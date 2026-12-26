import { Data } from "../components/common/Loader";
import { Title } from "../components/layout/Navbar";
import { Actions, useRecords } from "../components/common/Records";
import EmptyState from "../components/common/EmptyState";
import categories from "../services/categoryService";
export default function Categories() {
  const records = useRecords("category");
  return (
    <>
      <Title title="Categories" add={records.add} entity="category" />
      <Data id={records.version} load={() => categories.list()}>
        {({ items }) => (
          <div className="grid">
            {["expense", "income"].map((type) => (
              <section className="card" key={type}>
                <h2 className={type}>
                  {type === "expense" ? "Expense" : "Income"} categories
                </h2>
                {items.some((c) => c.type === type) ? (
                  items
                    .filter((c) => c.type === type)
                    .map((c) => (
                      <div key={c.id} className="row line">
                        <strong>{c.name}</strong>
                        <Actions edit={records.edit} item={c} />
                      </div>
                    ))
                ) : (
                  <EmptyState>No {type} categories yet.</EmptyState>
                )}
              </section>
            ))}
          </div>
        )}
      </Data>
      {records.ui()}
    </>
  );
}
