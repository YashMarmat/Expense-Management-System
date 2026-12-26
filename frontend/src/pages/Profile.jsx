import { useState } from "react";
import useAuth from "../hooks/useAuth";
import Button from "../components/common/Button";
import { Title } from "../components/layout/Navbar";
export default function Profile() {
  const { user, update, logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await update(e.currentTarget.elements.fullName.value);
      setMessage("Profile updated");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Title title="Profile" />
      <form className="card profile" onSubmit={submit}>
        <label>
          Full name
          <input
            name="fullName"
            required
            maxLength="100"
            defaultValue={user.name}
            onChange={() => setMessage("")}
          />
        </label>
        <label>
          Email address
          <input readOnly value={user.email} />
        </label>
        {message && <div role="status">{message}</div>}
        <div className="row">
          <Button busy={busy}>Save changes</Button>
          <button type="button" onClick={() => logout()}>
            Log out
          </button>
        </div>
      </form>
    </>
  );
}
