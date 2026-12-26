import { useState } from "react";
import { Data } from "../components/common/Loader";
import { Title } from "../components/layout/Navbar";
import {
  categoryName,
  Actions,
  useRecords,
} from "../components/common/Records";
import EmptyState from "../components/common/EmptyState";
import categories from "../services/categoryService";
import budgets from "../services/budgetService";
import { currentMonth } from "../utils/dateUtils";
import { money } from "../utils/formatCurrency";
export function BudgetRows({ items, list, edit }) {
  return items.length ? (
    items.map((item) => (
      <div key={item.id} className="budget">
        <div className="row">
          <strong>{categoryName(list, item.category_id)}</strong>
          {edit && <Actions item={item} edit={edit} />}
          <b className={item.overspent ? "expense" : ""}>
            {item.percentage_utilised}%
          </b>
        </div>
        <progress
          aria-label="Budget used"
          className={item.overspent ? "over" : ""}
          max="100"
          value={Math.min(100, item.percentage_utilised)}
        />
        <div className="row">
          <span>
            {money(item.spent_minor)} of {money(item.limit_minor)}
          </span>
          <span className={item.overspent ? "expense" : ""}>
            {money(Math.abs(item.remaining_minor))}{" "}
            {item.overspent ? "overspent" : "left"}
          </span>
        </div>
      </div>
    ))
  ) : (
    <EmptyState>No budgets for this month.</EmptyState>
  );
}
export default function Budgets() {
  const [month, setMonth] = useState(currentMonth);
  const records = useRecords("budget", month);
  return (
    <Data id={records.version} load={() => categories.list()}>
      {({ items: list }) => (
        <>
          <Title
            title="Budgets"
            {...{ month, setMonth }}
            entity="budget"
            add={records.add}
          />
          <Data id={month} load={() => budgets.list({ month })}>
            {(data) => (
              <section className="card">
                <h2>Monthly budgets</h2>
                <BudgetRows
                  items={data.items}
                  list={list}
                  edit={records.edit}
                />
              </section>
            )}
          </Data>
          {records.ui(list)}
        </>
      )}
    </Data>
  );
}
