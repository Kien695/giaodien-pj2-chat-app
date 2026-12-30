import { IconButton, Popover } from "@mui/material";
import { useId } from "react";
import { useSelector } from "react-redux";
import {
  LuCircleCheck,
  LuCrown,
  LuLanguages,
  LuLock,
  LuMessageSquareText,
  LuSparkles,
  LuX,
} from "react-icons/lu";
import usePlusCheckout from "../../hooks/usePlusCheckout";
import { isActivePlus } from "../../utils/aiPlan";
import styles from "./AssistantPopover.module.css";

const freeFeatures = [
  { label: "Tóm tắt ngắn", detail: "3 lượt/ngày", Icon: LuCircleCheck },
  { label: "Gợi ý trả lời nhanh", Icon: LuMessageSquareText },
  { label: "Dịch tin nhắn", Icon: LuLanguages },
];

const plusFeatures = [
  "Tóm tắt toàn bộ & To-do",
  "Tóm tắt file PDF/Word",
  "Tìm kiếm AI (RAG)",
  "Nhắn tin trực tiếp với AI",
  "Giao diện người dùng cải tiến",
];

export default function AssistantPopover({
  anchorEl,
  onClose,
  placement = "side",
}) {
  const titleId = useId();
  const above = placement === "above";
  const user = useSelector((state) => state.user);
  const hasPlus = isActivePlus(user);
  const { isCreatingPayment, startCheckout } = usePlusCheckout();

  return (
    <Popover
      open={Boolean(anchorEl)}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{
        vertical: above ? "top" : "bottom",
        horizontal: above ? "left" : "right",
      }}
      transformOrigin={{ vertical: "bottom", horizontal: "left" }}
      slotProps={{
        paper: {
          role: "dialog",
          "aria-modal": true,
          "aria-labelledby": titleId,
          sx: {
            ml: above ? 0 : 1,
            mb: above ? 1 : 0,
            width: 300,
            maxWidth: above ? "calc(100vw - 32px)" : "calc(100vw - 96px)",
            border: "1px solid #e2e8f0",
            borderRadius: "16px",
            bgcolor: "#fff",
            color: "#182337",
            boxShadow: "0 12px 36px rgba(15, 35, 75, 0.18)",
          },
        },
      }}
    >
      <header className={styles.header}>
        <span className={styles.headerIcon}>
          <LuSparkles size={19} aria-hidden="true" />
        </span>
        <h2 id={titleId} className={styles.title}>
          Trợ lý AI
          <span>Chat Assistant</span>
        </h2>
        <IconButton onClick={onClose} aria-label="Đóng trợ lý AI" size="small">
          <LuX size={18} />
        </IconButton>
      </header>
      <div className={styles.body}>
        <h3 className={styles.freeLabel}>MIỄN PHÍ</h3>
        <ul className={styles.features}>
          {freeFeatures.map(({ label, detail, Icon }) => (
            <li key={label}>
              <Icon className={styles.featureIcon} aria-hidden="true" />
              {label}
              {detail && <span className={styles.detail}>{detail}</span>}
            </li>
          ))}
        </ul>
        <div className={styles.plusSection}>
          <div className={styles.plusHeader}>
            <h3
              className={`${styles.plusLabel}${hasPlus ? " badge-shimmer" : ""}`}
            >
              <LuCrown size={13} aria-hidden="true" /> PLUS
            </h3>
            <span className={styles.price}>
              {hasPlus ? "Đang sử dụng" : "200k / 30 ngày"}
            </span>
          </div>
          <ul className={styles.features}>
            {plusFeatures.map((label) => (
              <li key={label}>
                {hasPlus ? (
                  <LuCircleCheck
                    className={styles.featureIcon}
                    aria-hidden="true"
                  />
                ) : (
                  <LuLock
                    className={styles.featureIcon}
                    aria-label="Đã khóa"
                    role="img"
                  />
                )}
                {label}
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          onClick={startCheckout}
          disabled={isCreatingPayment}
          aria-busy={isCreatingPayment}
          className={styles.upgrade}
        >
          <LuCrown size={16} aria-hidden="true" />
          {isCreatingPayment
            ? "Đang tạo đơn…"
            : hasPlus
              ? "Gia hạn qua VNPay"
              : "Nâng cấp qua VNPay"}
        </button>
      </div>
    </Popover>
  );
}
