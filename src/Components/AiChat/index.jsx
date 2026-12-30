import { useEffect, useState } from "react";
import { LuSend, LuSparkles } from "react-icons/lu";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import usePlusCheckout from "../../hooks/usePlusCheckout";
import { postData } from "../../utils/api";

const prompts = [
  "Tóm tắt công việc hôm nay",
  "Dịch sang tiếng Anh",
  "Viết email xin nghỉ phép",
];

const ensureRoom = () => postData("/chat/ai/room");

export function AiConversationPin() {
  const navigate = useNavigate();
  const [roomId, setRoomId] = useState(null);

  useEffect(() => {
    let active = true;
    ensureRoom().then((result) => {
      if (active) setRoomId(result.roomId);
    }).catch(() => {
      // Người dùng vẫn có thể thử lại bằng cách bấm vào phòng.
    });
    return () => { active = false; };
  }, []);

  async function openRoom() {
    try {
      const id = roomId ?? (await ensureRoom()).roomId;
      setRoomId(id);
      navigate(`/chat/${id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Không thể mở phòng Trợ lý AI.");
    }
  }

  return (
    <button
      type="button"
      onClick={openRoom}
      className="plus-ai-pin animate-soft-glow mx-3 my-2 shrink-0 rounded-xl bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 p-[1px] text-left shadow-sm transition-all duration-200 motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none"
    >
      <span className="flex items-center gap-3 rounded-[11px] bg-gradient-to-r from-white to-indigo-50/95 px-3 py-2.5 text-slate-900 backdrop-blur-sm dark:from-slate-900 dark:to-indigo-950 dark:text-indigo-50">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-700 text-white shadow-sm">
          <LuSparkles size={21} className="animate-float-gentle" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold">
            Trợ lý AI
            <span className="badge-shimmer rounded-full bg-indigo-100 px-1.5 text-[10px] font-bold text-indigo-800 dark:bg-indigo-900 dark:text-indigo-100">PLUS</span>
          </span>
          <span className="block truncate text-xs text-slate-600 dark:text-indigo-200">Hỏi bất cứ điều gì...</span>
        </span>
        {roomId && <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
          Online
        </span>}
      </span>
    </button>
  );
}

export function AiQuickPrompts({ onSend, busy }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-3 px-4 pt-10 text-center">
      <LuSparkles size={28} className="text-indigo-500" aria-hidden="true" />
      <p className="font-semibold">Bạn muốn Trợ lý AI giúp gì?</p>
      <div className="flex flex-wrap justify-center gap-2">
        {prompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={busy}
            onClick={() => onSend(prompt)}
            className="app-panel app-hover rounded-full border px-3 py-1.5 text-sm disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}

export function AiChatComposer({ onSend, unlocked, busy, assistantAction }) {
  const [draft, setDraft] = useState("");
  const { startCheckout, isCreatingPayment } = usePlusCheckout();
  if (!unlocked) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-sm">
        <span>Cần gói AI Plus còn hiệu lực để tiếp tục trò chuyện.</span>
        <button type="button" disabled={isCreatingPayment} onClick={startCheckout} className="rounded-lg bg-indigo-600 px-3 py-2 font-semibold text-white disabled:opacity-60">
          {isCreatingPayment ? "Đang tạo đơn…" : "Gia hạn qua VNPay"}
        </button>
      </div>
    );
  }

  async function submit(event) {
    event.preventDefault();
    if (draft.trim() && await onSend(draft)) setDraft("");
  }

  return (
    <form onSubmit={submit} className="flex items-center gap-2 border-t px-3 py-3">
      {assistantAction}
      <input
        className="app-input min-w-0 flex-1 rounded-lg border px-3 py-2"
        aria-label="Tin nhắn cho Trợ lý AI"
        placeholder="Nhập câu hỏi cho Trợ lý AI"
        maxLength={4000}
        value={draft}
        disabled={busy}
        onChange={(event) => setDraft(event.target.value)}
      />
      <button type="submit" aria-label="Gửi tin nhắn" disabled={busy || !draft.trim()} className="rounded-lg bg-indigo-600 p-2.5 text-white disabled:opacity-50">
        <LuSend size={18} />
      </button>
    </form>
  );
}
