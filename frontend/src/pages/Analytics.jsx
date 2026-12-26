import { money } from "../utils/formatCurrency";
import { useState } from "react";
import { Title } from "../components/layout/Navbar";
import { Data } from "../components/common/Loader";
import ExpenseChart, { Series } from "../components/dashboard/ExpenseChart";
import { trends, comparison, distribution } from "../services/reportService";
export default function Analytics() {
  const [start_date, start] = useState("");
  const [end_date, end] = useState("");
  const params = { start_date, end_date };
  return (
    <>
      <Title title="Analytics" />
      <section className="card filters">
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
        <button
          onClick={() => {
            start("");
            end("");
          }}
        >
          All dates
        </button>
      </section>
      <Data
        id={params}
        load={() =>
          Promise.all([
            trends(params),
            comparison(params),
            distribution(params),
          ])
        }
      >
        {([line, bars, pie]) => (
          <>
            <Series trend items={line.items} />
            <div className="grid">
              <Series items={bars.items} />
              <ExpenseChart items={pie.items} />
            </div>
            <section className="card">
              <h2>Monthly breakdown</h2>
              {bars.items.length ? (
                <div className="table">
                  <table>
                    <thead>
                      <tr>
                        <th>Month</th>
                        <th>Income</th>
                        <th>Expenses</th>
                        <th>Net balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bars.items.map((row) => (
                        <tr key={row.month}>
                          <td>{row.month}</td>
                          <td className="income">{money(row.income_minor)}</td>
                          <td className="expense">
                            {money(row.expenses_minor)}
                          </td>
                          <td>{money(row.balance_minor)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>No activity recorded.</p>
              )}
            </section>
          </>
        )}
      </Data>
    </>
  );
}
