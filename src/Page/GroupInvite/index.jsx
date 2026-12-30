import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { LuUsers } from "react-icons/lu";
import { postData } from "../../utils/api";

export default function GroupInvite() {
  const { inviteToken } = useParams();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const signedIn = Boolean(localStorage.getItem("accessToken"));

  async function join() {
    setBusy(true);
    setError("");
    try {
      const { roomId } = await postData(`/auth/groups/invite/${encodeURIComponent(inviteToken)}/join`);
      navigate(`/chat/${roomId}`, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Không thể tham gia nhóm.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="app-card w-full max-w-sm space-y-4 rounded-2xl border p-6">
        <LuUsers size={28} className="text-blue-600" aria-hidden="true" />
        <h1 className="text-xl font-semibold">Lời mời tham gia nhóm</h1>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        {signedIn ? (
          <button type="button" onClick={join} disabled={busy} className="app-primary-button rounded-lg px-4 py-2">
            {busy ? "Đang tham gia…" : "Tham gia nhóm"}
          </button>
        ) : (
          <>
            <p className="app-muted text-sm">Đăng nhập rồi mở lại liên kết này để tham gia.</p>
            <Link to="/auth" className="app-primary-button inline-block rounded-lg px-4 py-2">Đăng nhập</Link>
          </>
        )}
      </div>
    </main>
  );
}
