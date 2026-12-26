import { useState } from "react";
import { Title } from "../components/layout/Navbar";
import { Data } from "../components/common/Loader";
import Totals from "../components/dashboard/SummaryCard";
import ExpenseChart from "../components/dashboard/ExpenseChart";
import { History } from "./Transactions";
import { today, currentMonth, displayDate } from "../utils/dateUtils";
import { summary, distribution } from "../services/reportService";
import categories from "../services/categoryService";
export default function Reports() {
  const [period, setPeriod] = useState("monthly");
  const [month, setMonth] = useState(currentMonth);
  const [date, setDate] = useState(today);
  const [start_date, start] = useState(currentMonth() + "-01");
  const [end_date, end] = useState(today);
  const params =
    period === "monthly"
      ? { period, month }
      : period === "weekly"
        ? { period, date }
        : { period, start_date, end_date };
  return (
    <>
      <Title title="Reports" />
      <section className="card filters">
        <label>
          Period
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="monthly">Monthly</option>
            <option value="weekly">Weekly</option>
            <option value="custom">Custom range</option>
          </select>
        </label>
        {period === "monthly" ? (
          <label>
            Month
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            />
          </label>
        ) : period === "weekly" ? (
          <label>
            Week containing
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        ) : (
          <>
            <label>
              From
              <input
                type="date"
                value={start_date}
                onChange={(e) => start(e.target.value)}
              />
            </label>
            <label>
              To
              <input
                type="date"
                value={end_date}
                onChange={(e) => end(e.target.value)}
              />
            </label>
          </>
        )}
      </section>
      {Object.values(params).every(Boolean) ? (
        <Data
          id={params}
          load={() =>
            Promise.all([
              summary(params),
              distribution(params),
              categories.list(),
            ])
          }
        >
          {([data, pie, list]) => (
            <>
              <div className="row">
                <h2>
                  {displayDate(data.start_date)} – {displayDate(data.end_date)}
                </h2>
                <button className="print" onClick={() => window.print()}>
                  Print summary
                </button>
              </div>
              <Totals data={data} />
              <ExpenseChart items={pie.items} />
              <section className="card history">
                <div className="row">
                  <h2>Transaction history</h2>
                  <button className="print" onClick={() => window.print()}>
                    Print summary
                  </button>
                </div>
                <History params={params} list={list.items} />
              </section>
            </>
          )}
        </Data>
      ) : (
        <p>Select a complete date range.</p>
      )}
    </>
  );
}
