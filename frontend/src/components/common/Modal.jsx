import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import Button from "./Button";
export default function Modal({
  title,
  children,
  close,
  save,
  action,
  disabled,
}) {
  const ref = useRef();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await save(Object.fromEntries(new FormData(event.currentTarget)));
      close(true);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="heading"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form onSubmit={submit}>
        <div className="row">
          <h2 id="heading">{title}</h2>
          <button
            type="button"
            disabled={busy}
            aria-label="Close"
            onClick={() => close()}
          >
            <X />
          </button>
        </div>
        {children}
        {error && <p role="alert">{error}</p>}
        <footer>
          <button type="button" disabled={busy} onClick={() => close()}>
            Cancel
          </button>
          <Button
            className={action === "Delete" ? "danger" : "primary"}
            busy={busy}
            disabled={disabled}
          >
            {action}
          </Button>
        </footer>
      </form>
    </dialog>
  );
}
