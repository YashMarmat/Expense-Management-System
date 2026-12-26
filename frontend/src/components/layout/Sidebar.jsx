import {
  LayoutDashboard,
  ArrowLeftRight,
  Shapes,
  ChartPie,
  ChartNoAxesCombined,
  Files,
  UserRound,
  LogOut,
  Layers,
  PanelLeftClose,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
export function Brand() {
  return (
    <div className="brand">
      <i>
        <Layers />
      </i>
      <span>Ledgerly</span>
    </div>
  );
}
const links = {
  Dashboard: LayoutDashboard,
  Transactions: ArrowLeftRight,
  Categories: Shapes,
  Budgets: ChartPie,
  Analytics: ChartNoAxesCombined,
  Reports: Files,
  Profile: UserRound,
};
export default function Sidebar({ toggle, close }) {
  const { logout } = useAuth();
  return (
    <aside>
      <Brand />
      <nav>
        {Object.entries(links).map(([title, Icon]) => (
          <NavLink
            key={title}
            onClick={close}
            title={title}
            to={"/" + title.toLowerCase()}
          >
            <Icon />
            <span>{title}</span>
          </NavLink>
        ))}
      </nav>
      <button className="collapse" onClick={toggle} aria-label="Toggle sidebar">
        <PanelLeftClose />
        <span>Collapse</span>
      </button>
      <button onClick={() => logout()} aria-label="Log out">
        <LogOut />
        <span>Log out</span>
      </button>
    </aside>
  );
}
