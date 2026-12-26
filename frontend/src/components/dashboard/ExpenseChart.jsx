import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Legend,
  Line,
  LineChart,
} from "recharts";
import { displayMonth } from "../../utils/dateUtils";
import { money } from "../../utils/formatCurrency";
import EmptyState from "../common/EmptyState";
const colors = [
  "#118775",
  "#ee8865",
  "#6286d7",
  "#edb64a",
  "#a082c8",
  "#69c4bb",
];
export default function ExpenseChart({ items }) {
  return (
    <section className="card">
      <h2>Expenses by category</h2>
      {items.length ? (
        <div className="donut">
          <div className="plot">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={items}
                  dataKey="expenses_minor"
                  nameKey="name"
                  innerRadius="61%"
                  outerRadius="86%"
                  paddingAngle={2}
                  isAnimationActive={false}
                >
                  {items.map((item, i) => (
                    <Cell
                      key={item.category_id}
                      fill={colors[i % colors.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={money} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul>
            {items.map((item, i) => (
              <li key={item.category_id}>
                <i style={{ background: colors[i % colors.length] }} />
                {item.name}
                <b>{money(item.expenses_minor)}</b>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <EmptyState>No expenses in this period.</EmptyState>
      )}
    </section>
  );
}
const compact = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
});
export function Series({ items, trend = false }) {
  const Chart = trend ? LineChart : BarChart;
  return (
    <section className="card">
      <h2>{trend ? "Monthly expense trend" : "Income vs expenses"}</h2>
      {items.length ? (
        <div className="plot">
          <ResponsiveContainer>
            <Chart
              data={items}
              margin={{ top: 12, right: 16, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                vertical={false}
                strokeDasharray="4 5"
                stroke="#e3e9ea"
              />
              <XAxis
                dataKey="month"
                tickFormatter={displayMonth}
                axisLine={false}
                tickLine={false}
                tickMargin={9}
              />
              <YAxis
                width={68}
                tickFormatter={(v) => "₹" + compact.format(v / 100)}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip formatter={money} labelFormatter={displayMonth} />
              <Legend
                iconType="circle"
                iconSize={9}
                wrapperStyle={{ paddingTop: 16 }}
              />
              {trend ? (
                <Line
                  type="linear"
                  dataKey="expenses_minor"
                  name="Expenses"
                  stroke="#087b69"
                  strokeWidth={3}
                  isAnimationActive={false}
                />
              ) : (
                <Bar
                  dataKey="income_minor"
                  name="Income"
                  fill="#138a70"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={55}
                  isAnimationActive={false}
                />
              )}
              {!trend && (
                <Bar
                  dataKey="expenses_minor"
                  name="Expenses"
                  fill="#ec7669"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={55}
                  isAnimationActive={false}
                />
              )}
            </Chart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyState>No transactions in this period.</EmptyState>
      )}
    </section>
  );
}
