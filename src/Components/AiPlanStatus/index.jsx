import { LuCrown } from "react-icons/lu";
import usePlusCheckout from "../../hooks/usePlusCheckout";
import { isActivePlus } from "../../utils/aiPlan";

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit", month: "2-digit", year: "numeric",
});

export default function AiPlanStatus({ user }) {
  const plus = isActivePlus(user);
  const { isCreatingPayment, startCheckout } = usePlusCheckout();

  return (
    <div className="flex flex-wrap items-center gap-2 py-1 text-sm">
      <div className="flex flex-col items-start gap-1">
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${plus ? "badge-shimmer bg-gradient-to-r from-amber-100 to-orange-200 text-amber-950" : "bg-slate-100 text-slate-600"}`}>
          {plus && <LuCrown aria-hidden="true" />}
          {plus ? "AI Plus" : "Gói Miễn phí"}
        </span>
        {plus && (
          <span className="text-xs text-[var(--text-secondary)]">
            Hết hạn: {user.aiPlusExpiredAt ? dateFormatter.format(new Date(user.aiPlusExpiredAt)) : "Chưa có ngày hết hạn"}
          </span>
        )}
      </div>
      <button
        type="button"
        disabled={isCreatingPayment}
        onClick={startCheckout}
        className={`ml-auto rounded-md px-2 py-1 text-xs font-semibold disabled:opacity-60 ${
          plus
            ? "animate-gradient-flow bg-gradient-to-r from-blue-700 via-purple-700 to-pink-700 text-white"
            : "bg-blue-50 text-blue-700 hover:bg-blue-100"
        }`}
      >
        {isCreatingPayment ? "Đang tạo đơn…" : plus ? "Gia hạn" : "Nâng cấp Plus"}
      </button>
    </div>
  );
}
