import { useEffect, useState } from "react";
import { useAuth } from "./useAuth.js";
import { IconClose } from "../components/ui/Icons.jsx";

const MODES = {
  login: {
    title: "Sign in",
    subtitle: "Access your saved favorite arcades.",
    cta: "Sign in",
  },
  register: {
    title: "Create account",
    subtitle: "Save favorites across devices with email verification.",
    cta: "Create account",
  },
  reset: {
    title: "Reset password",
    subtitle: "We'll send a password reset link to your inbox.",
    cta: "Send reset link",
  },
};

export default function AuthModal({ initialMode = "login", onClose }) {
  const { signIn, signUp, resetPassword, friendlyAuthError } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  function switchMode(next) {
    setMode(next);
    setError(null);
    setNotice(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (mode === "register" && password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setBusy(true);
    try {
      if (mode === "login") {
        await signIn(email, password);
        onClose();
      } else if (mode === "register") {
        await signUp(email, password);
        setNotice(
          "Verification email sent — check your inbox (and spam folder) to unlock favorites.",
        );
        setMode("login");
      } else {
        await resetPassword(email);
        setNotice("Reset email sent — check your inbox for the reset link.");
      }
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="auth-modal-title">{MODES[mode].title}</h2>
            <p className="modal-subtitle">{MODES[mode].subtitle}</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            <IconClose size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            <span>Email</span>
            <input
              type="email"
              className="field-input"
              required
              autoFocus
              value={email}
              autoComplete="email"
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>

          {mode !== "reset" && (
            <label>
              <span>Password</span>
              <input
                type="password"
                className="field-input"
                required
                minLength={6}
                value={password}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
              />
            </label>
          )}

          {mode === "register" && (
            <label>
              <span>Confirm password</span>
              <input
                type="password"
                className="field-input"
                required
                value={confirm}
                autoComplete="new-password"
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter password"
              />
            </label>
          )}

          {error && <p className="form-error">{error}</p>}
          {notice && <p className="form-notice">{notice}</p>}

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Please wait…" : MODES[mode].cta}
          </button>
        </form>

        <div className="auth-switch">
          {mode === "login" && (
            <>
              <button type="button" onClick={() => switchMode("reset")}>
                Forgot password?
              </button>
              <span aria-hidden="true">·</span>
              <button type="button" onClick={() => switchMode("register")}>
                Create an account
              </button>
            </>
          )}
          {mode === "register" && (
            <button type="button" onClick={() => switchMode("login")}>
              Already have an account? Sign in
            </button>
          )}
          {mode === "reset" && (
            <button type="button" onClick={() => switchMode("login")}>
              Back to sign in
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
