export default function Button({ busy, children, ...props }) {
  return (
    <button
      type="submit"
      className="primary"
      {...props}
      disabled={busy || props.disabled}
    >
      {busy ? "Please wait…" : children}
    </button>
  );
}
