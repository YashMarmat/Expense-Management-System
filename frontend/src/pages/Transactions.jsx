import { useState, useEffect } from "react";
import { Data } from "../components/common/Loader";
import { Title } from "../components/layout/Navbar";
import { useRecords } from "../components/common/Records";
import RecentTransactions from "../components/dashboard/RecentTransactions";
import Pagination from "../components/common/Pagination";
import transactions from "../services/transactionService";
import categories from "../services/categoryService";

export function History({ params, list, edit, search = "", version = 0 }) {
  const [page, setPage] = useState(1);
  return (
    <Data
      id={[params, page, version]}
      load={() => transactions.list({ ...params, page, per_page: 10 })}
    >
      {(data) => <Results {...{ data, setPage, list, edit, search }} />}
    </Data>
  );
}
function Results({ data, setPage, list, edit, search }) {
  useEffect(() => {
    if (data.page > 1 && data.page > data.pages)
      setPage(Math.max(1, data.pages));
  }, [data, setPage]);
  return (
    <>
      <RecentTransactions
        items={data.items.filter((row) =>
          row.description.toLowerCase().includes(search.toLowerCase()),
        )}
        list={list}
        edit={edit}
      />
      <Pagination data={data} setPage={setPage} />
    </>
  );
}
export default function Transactions() {
  const [params, setParams] = useState({});
  const [search, setSearch] = useState("");
  const records = useRecords("transaction");
  function filter(name) {
    return {
      value: params[name] || "",
      onChange: (e) => setParams({ ...params, [name]: e.target.value }),
    };
  }
  return (
    <Data id={records.version} load={() => categories.list()}>
      {({ items: list }) => (
        <>
          <Title title="Transactions" add={records.add} entity="transaction" />

          <section className="filters card">
            <label>
              Search this page
              <input
                placeholder="Description"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <label>
              From
              <input type="date" {...filter("start_date")} />
            </label>
            <label>
              To
              <input type="date" {...filter("end_date")} />
            </label>
            <label>
              Type
              <select {...filter("type")}>
                <option value="">All types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </label>
            <label>
              Category
              <select {...filter("category_id")}>
                <option value="">All categories</option>
                {list.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Sort
              <select {...filter("sort")}>
                <option value="desc">Newest first</option>
                <option value="asc">Oldest first</option>
              </select>
            </label>
            <button
              onClick={() => {
                setSearch("");
                setParams({});
              }}
            >
              Reset
            </button>
          </section>
          <section className="card">
            <History
              key={JSON.stringify(params)}
              {...{ params, search, list }}
              edit={records.edit}
            />
          </section>
          {records.ui(list)}
        </>
      )}
    </Data>
  );
}
