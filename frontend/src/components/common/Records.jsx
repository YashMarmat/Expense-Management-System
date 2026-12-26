import { Data } from "./Loader";
import { useEffect, useState } from "react";
import { Pencil, Trash2, CheckCircle2 } from "lucide-react";
import Modal from "./Modal";
import categories from "../../services/categoryService";
import transactions from "../../services/transactionService";
import budgets from "../../services/budgetService";
import { today } from "../../utils/dateUtils";
const resources = {
  category: categories,
  transaction: transactions,
  budget: budgets,
};
export const categoryName = (list, id) =>
  list.find((c) => c.id === id)?.name || "Unknown category";
export function Actions({ edit, item }) {
  return (
    <div className="actions">
      <button aria-label="Edit" onClick={() => edit(item)}>
        <Pencil />
      </button>
      <button aria-label="Delete" onClick={() => edit(item, true)}>
        <Trash2 />
      </button>
    </div>
  );
}
export function useRecords(entity, month) {
  const [draft, setDraft] = useState(null);
  const [message, setMessage] = useState("");
  const [version, refresh] = useState(0);
  function edit(item, remove = false) {
    setDraft({ item, remove });
    setMessage("");
  }
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 3500);
      return () => clearTimeout(timer);
    }
  }, [message]);
  function close(saved) {
    if (saved) {
      refresh((v) => v + 1);
      setMessage(draft.remove ? "Deleted successfully" : "Saved successfully");
    }
    setDraft(null);
  }
  return {
    version,
    add: () => edit({}),
    edit,
    ui: (list = []) => (
      <>
        {message && (
          <div role="status" className="toast">
            <CheckCircle2 />
            {message}
          </div>
        )}
        {draft &&
          (entity === "transaction" && draft.item.id && !draft.remove ? (
            <Data
              id={draft.item.id}
              load={() => transactions.get(draft.item.id)}
              cancel={() => close()}
            >
              {(item) => (
                <Editor
                  entity={entity}
                  item={item}
                  list={list}
                  month={month}
                  close={close}
                />
              )}
            </Data>
          ) : (
            <Editor
              {...draft}
              entity={entity}
              list={list}
              month={month}
              close={close}
            />
          ))}
      </>
    ),
  };
}
function Editor({ entity, item, list, month, remove, close }) {
  const service = resources[entity];
  const category = entity === "category";
  const transaction = entity === "transaction";
  const [type, setType] = useState(item.type || "expense");
  const [extra, setExtra] = useState(null);
  const choices = (extra ? [...list, extra] : list).filter(
    (c) => c.type === type,
  );
  const [newCategory, setNew] = useState(false);
  const creating = newCategory || !choices.length;
  const amount = transaction ? item.amount_minor : item.limit_minor;
  const action = remove ? "Delete" : item.id ? "Save changes" : "Add " + entity;
  const title = (remove ? "Delete " : item.id ? "Edit " : "Add ") + entity;
  const date = month && !today().startsWith(month) ? month + "-01" : today();
  async function save(values) {
    if (remove) return service.remove(item.id);
    if (category) return service.save(values, item.id);
    const { newName, ...data } = values;
    if (
      !/^[0-9]{1,12}([.][0-9]{1,2})?$/.test(data.amount || data.limit) ||
      Number(data.amount || data.limit) <= 0
    )
      throw Error("Enter a positive amount with up to two decimal places.");
    if (creating) {
      const created = await categories.save({ name: newName, type });
      setExtra(created);
      setNew(false);
      data.category_id = created.id;
    } else data.category_id = Number(data.category_id);
    return service.save(data, item.id);
  }
  return (
    <Modal title={title} action={action} save={save} close={close}>
      {remove ? (
        <p>
          Delete {item.name || item.description || "this " + entity}? This
          cannot be undone.
        </p>
      ) : (
        <>
          {(transaction || category) && (
            <label>
              Type
              <select
                name="type"
                value={type}
                disabled={category && !!item.id}
                onChange={(e) => {
                  setType(e.target.value);
                  setNew(false);
                }}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </label>
          )}
          {category ? (
            <label>
              Category name
              <input
                name="name"
                required
                maxLength="80"
                defaultValue={item.name}
              />
            </label>
          ) : (
            <>
              {choices.length > 0 && (
                <label>
                  Category
                  <select
                    key={type + (extra?.id || "")}
                    name="category_id"
                    defaultValue={extra?.id || item.category_id || ""}
                    required
                    onChange={(e) => setNew(e.target.value === "new")}
                  >
                    <option value="">Select category</option>
                    {choices.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                    <option value="new">+ New category</option>
                  </select>
                </label>
              )}
              {creating && (
                <label>
                  New {type} category
                  <input
                    name="newName"
                    required
                    maxLength="80"
                    placeholder="Category name"
                  />
                </label>
              )}
              <label>
                {transaction ? "Amount" : "Budget limit"} (₹)
                <input
                  required
                  name={transaction ? "amount" : "limit"}
                  inputMode="decimal"
                  pattern="[0-9]{1,12}([.][0-9]{1,2})?"
                  title="Enter rupees with up to two decimal places"
                  defaultValue={amount ? (amount / 100).toFixed(2) : ""}
                />
              </label>
              {transaction ? (
                <>
                  <label>
                    Date
                    <input
                      required
                      type="date"
                      name="date"
                      defaultValue={item.date || date}
                    />
                  </label>
                  <label>
                    Description
                    <input
                      name="description"
                      maxLength="500"
                      defaultValue={item.description}
                    />
                  </label>
                </>
              ) : (
                <label>
                  Month
                  <input
                    required
                    type="month"
                    name="month"
                    defaultValue={item.month || month}
                  />
                </label>
              )}
            </>
          )}
        </>
      )}
    </Modal>
  );
}
