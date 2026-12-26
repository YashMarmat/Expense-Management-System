import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
import { money } from "../../utils/formatCurrency";
function SummaryCard({ icon: Icon, label, value, tone }) {
  return (
    <section className={"card metric " + tone}>
      <i>
        <Icon />
      </i>
      <div>
        <span>{label}</span>
        <strong>{money(value)}</strong>
      </div>
    </section>
  );
}
export default function Totals({ data }) {
  return (
    <div className="metrics">
      <SummaryCard
        label="Total income"
        value={data.income_minor}
        icon={ArrowDownLeft}
        tone="income"
      />
      <SummaryCard
        label="Total expenses"
        value={data.expenses_minor}
        icon={ArrowUpRight}
        tone="expense"
      />
      <SummaryCard
        label="Net balance"
        value={data.balance_minor}
        icon={Wallet}
        tone="balance"
      />
    </div>
  );
}
