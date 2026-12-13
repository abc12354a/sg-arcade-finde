import { useState } from "react";
import { useAuth } from "./useAuth.js";
import { IconMail } from "../components/ui/Icons.jsx";

export default function VerifyBanner() {
  const { user, verified, resendVerification, refreshUser, firebaseReady } = useAuth();
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!firebaseReady || !user || verified) return null;

  async function handleResend() {
    setBusy(true);
    try {
      await resendVerification();
      setNotice("Sent — check your inbox");
    } catch {
      setNotice("Could not resend right now");
    } finally {
      setBusy(false);
    }
  }

  async function handleRefresh() {
    setBusy(true);
    try {
      await refreshUser();
      setNotice("Checked");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="verify-banner" role="status">
      <span className="verify-banner-msg">
        <IconMail size={16} />
        <span>
          Verification email sent to <strong>{user.email}</strong> — verify to unlock favorites.
        </span>
      </span>
      <span className="verify-actions">
        <button type="button" disabled={busy} onClick={handleResend}>
          Resend email
        </button>
        <button type="button" disabled={busy} onClick={handleRefresh}>
          I&apos;ve verified — refresh
        </button>
        {notice && <em>{notice}</em>}
      </span>
    </div>
  );
}
