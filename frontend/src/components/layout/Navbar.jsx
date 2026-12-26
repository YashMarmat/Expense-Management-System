import { Menu, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
export default function Navbar({ toggle }) {
  const { user } = useAuth();
  return (
    <header>
      <button className="menu" aria-label="Toggle menu" onClick={toggle}>
        <Menu />
      </button>
      <Link to="/profile" className="identity">
        <b>{user.name.slice(0, 1).toUpperCase()}</b>
        {user.name}
      </Link>
    </header>
  );
}
export function Title({ title, month, setMonth, add, entity, children }) {
  return (
    <div className="row title">
      <h1>{title}</h1>
      <div className="actions">
        {children}
        {month && (
          <input
            type="month"
            aria-label="Month"
            value={month}
            onChange={(e) => {
              if (e.target.value) setMonth(e.target.value);
            }}
          />
        )}
        {add && (
          <button className="primary" onClick={add}>
            <Plus />
            Add {entity}
          </button>
        )}
      </div>
    </div>
  );
}
