import { Actions, categoryName } from "../common/Records";
import EmptyState from "../common/EmptyState";
import { money } from "../../utils/formatCurrency";
import { displayDate } from "../../utils/dateUtils";
export default function RecentTransactions({ items, list, edit }) {
  if (!items.length) return <EmptyState>No transactions to show.</EmptyState>;
  return (
    <div className="table">
      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th>Category</th>
            <th>Date</th>
            <th>Type</th>
            <th className="right">Amount</th>
            {edit && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>{item.description || "—"}</td>
              <td>{categoryName(list, item.category_id)}</td>
              <td>{displayDate(item.date)}</td>
              <td>
                <span className={"pill " + item.type}>{item.type}</span>
              </td>
              <td className={"right " + item.type}>
                {item.type === "expense" ? "−" : "+"}
                {money(item.amount_minor)}
              </td>
              {edit && (
                <td>
                  <Actions item={item} edit={edit} />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
