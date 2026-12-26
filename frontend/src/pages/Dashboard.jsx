import { useState } from "react";
import { Link } from "react-router-dom";
import { Title } from "../components/layout/Navbar";
import { Data } from "../components/common/Loader";
import { useRecords } from "../components/common/Records";
import Totals from "../components/dashboard/SummaryCard";
import RecentTransactions from "../components/dashboard/RecentTransactions";
import ExpenseChart, { Series } from "../components/dashboard/ExpenseChart";
import { BudgetRows } from "./Budgets";
import { dashboard } from "../services/dashboardService";
import categories from "../services/categoryService";
import { currentMonth } from "../utils/dateUtils";
export default function Dashboard() {
  const [month, setMonth] = useState(currentMonth);
  const records = useRecords("transaction", month);
  return (
    <Data
      id={[month, records.version]}
      load={() => Promise.all([dashboard(month), categories.list()])}
    >
      {([data, { items: list }]) => (
        <>
          <Title
            title="Dashboard"
            {...{ month, setMonth }}
            add={records.add}
            entity="transaction"
          />
          <Totals data={data} />
          <div className="grid">
            <Series items={data.recent_transactions.length ? [data] : []} />
            <ExpenseChart items={data.categories} />
          </div>
          <section className="card">
            <div className="row">
              <h2>Recent transactions</h2>
              <Link to="/transactions">View all →</Link>
            </div>
            <RecentTransactions items={data.recent_transactions} list={list} />
          </section>
          <section className="card">
            <div className="row">
              <h2>Monthly budgets</h2>
              <Link to="/budgets">Manage →</Link>
            </div>
            <BudgetRows items={data.budgets} list={list} />
          </section>
          {records.ui(list)}
        </>
      )}
    </Data>
  );
}
