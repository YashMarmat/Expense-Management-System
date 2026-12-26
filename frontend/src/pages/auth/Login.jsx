import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  UserRound,
} from "lucide-react";
import { register } from "../../services/authService";
import useAuth from "../../hooks/useAuth";
import { Brand } from "../../components/layout/Sidebar";
import Button from "../../components/common/Button";
import "./auth.css";
function Artwork() {
  return (
    <div className="art" aria-hidden="true">
      <svg viewBox="0 0 520 380" fill="none">
        {Array.from({ length: 18 }, (_, i) => (
          <ellipse
            key={i}
            cx="260"
            cy="204"
            rx={185 + i * 10}
            ry={84 + i * 7}
            transform="rotate(-27 260 204)"
            stroke="#87e8c9"
            opacity=".19"
          />
        ))}
        <g transform="translate(61 143) rotate(-15)">
          <rect
            width="279"
            height="171"
            rx="19"
            fill="#1a8a77"
            stroke="#65d8b8"
          />
          <path d="M0 31H279V63H0Z" fill="#07584e" />
        </g>
        <g transform="translate(166 62) rotate(11)">
          <rect width="278" height="177" rx="20" fill="#aeefd4" />
          <clipPath id="curve">
            <rect width="278" height="177" rx="20" />
          </clipPath>
          <g clipPath="url(#curve)">
            {Array.from({ length: 20 }, (_, i) => (
              <circle
                key={i}
                cx="263"
                cy="178"
                r={35 + 7 * i}
                stroke="#68cdaa"
              />
            ))}
          </g>
          <rect
            x="25"
            y="29"
            width="39"
            height="31"
            rx="7"
            fill="#f7d890"
            stroke="#c59948"
          />
          <path d="M25 44h39M37 29v31M52 29v31" stroke="#c59948" />
          {Array.from({ length: 12 }, (_, i) => (
            <circle
              key={i}
              cx={28 + i * 10 + Math.floor(i / 4) * 13}
              cy="105"
              r="3"
              fill="#085748"
            />
          ))}
          <rect x="25" y="135" width="85" height="8" rx="4" fill="#378870" />
          <circle cx="221" cy="139" r="17" fill="#115d50" />
          <circle cx="241" cy="139" r="17" fill="#298a74" opacity=".8" />
        </g>
        <g transform="translate(380 267) rotate(14)">
          <circle r="48" cy="6" fill="#d69f49" />
          <circle r="48" fill="#ffdb8d" />
          <circle r="39" stroke="#c59542" strokeWidth="2" />
          <path
            d="M-14 -18h29m-29 10h29m-26-10c24 0 20 21-1 21l18 19"
            stroke="#955723"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
        <path
          d="M99 30q1 23 22 24-21 2-22 24-2-22-22-24 20-1 22-24M462 184q1 15 15 16-14 1-15 16-2-15-15-16 13-1 15-16"
          fill="#fff3ba"
        />
      </svg>
    </div>
  );
}
export default function Login({ signup = false }) {
  const { user, signIn, expired } = useAuth();
  const [visible, show] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (user) return <Navigate to="/dashboard" replace />;
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const { name, email, password } = Object.fromEntries(
      new FormData(e.currentTarget),
    );
    try {
      if (signup) await register({ name, email, password });
      await signIn({ email, password });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }
  return (
    <div className="auth">
      <section>
        <Brand />
        <Artwork />
        <div className="pitch">
          <h1>
            Your money, <em>in focus.</em>
          </h1>
          <p>Track expenses, plan budgets and see where your money goes.</p>
        </div>
      </section>
      <main>
        <form onSubmit={submit}>
          <h1>{signup ? "Create your account" : "Welcome back"}</h1>
          <p>
            {signup
              ? "Get started with Ledgerly."
              : "Sign in to your Ledgerly account."}
          </p>
          {!signup && expired && (
            <div role="alert">Your session expired. Please sign in again.</div>
          )}
          {signup && (
            <label>
              Full name
              <div className="field">
                <UserRound />
                <input
                  name="name"
                  autoComplete="name"
                  placeholder="Your full name"
                  required
                  maxLength="100"
                />
              </div>
            </label>
          )}
          <label>
            Email address
            <div className="field">
              <Mail />
              <input
                name="email"
                placeholder="you@example.com"
                autoComplete="email"
                type="email"
                required
                maxLength="254"
              />
            </div>
          </label>
          <label>
            Password
            <div className="field">
              <LockKeyhole />
              <input
                name="password"
                placeholder={
                  signup ? "At least 8 characters" : "Enter your password"
                }
                type={visible ? "text" : "password"}
                autoComplete={signup ? "new-password" : "current-password"}
                minLength={signup ? 8 : 1}
                maxLength="256"
                required
              />
              <button
                type="button"
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => show(!visible)}
              >
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </label>
          {error && <div role="alert">{error}</div>}
          <Button busy={busy}>
            {signup ? "Create account" : "Sign in"}
            <ArrowRight />
          </Button>
          <div className="switch">
            {signup ? "Already have an account?" : "Don’t have an account?"}{" "}
            <Link to={signup ? "/login" : "/register"}>
              {signup ? "Sign in" : "Create account"}
            </Link>
          </div>
        </form>
      </main>
    </div>
  );
}
