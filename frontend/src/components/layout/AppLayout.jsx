import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
export default function AppLayout() {
  const [small, setSmall] = useState(false);
  const [open, setOpen] = useState(false);
  function toggle() {
    if (window.matchMedia("(max-width: 800px)").matches) setOpen(!open);
    else setSmall(!small);
  }
  useEffect(() => {
    const media = window.matchMedia("(max-width:800px)");
    function reset() {
      setOpen(false);
    }
    media.addEventListener("change", reset);
    function escape(e) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", escape);
    return () => {
      media.removeEventListener("change", reset);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <div className={"shell " + (small ? "small " : "") + (open ? "open" : "")}>
      <Sidebar toggle={toggle} close={() => setOpen(false)} />
      {open && (
        <button
          className="shade"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="workspace" inert={open ? "" : undefined}>
        <Navbar toggle={toggle} />
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
