import { Inbox } from "lucide-react";
export default function EmptyState({ children }) {
  return (
    <div className="state">
      <Inbox size={23} />
      {children}
    </div>
  );
}
