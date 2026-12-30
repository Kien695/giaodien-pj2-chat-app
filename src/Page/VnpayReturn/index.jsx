import { useEffect, useRef, useState } from "react";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import { Link, useSearchParams } from "react-router-dom";
import { LuCircleCheck, LuClock, LuCircleAlert } from "react-icons/lu";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { postData } from "../../utils/api";
import { setUser } from "../../redux/userSlice";

const resultCopy = {
  LOADING: ["Đang kiểm tra giao dịch", "Đang lấy trạng thái đơn từ máy chủ."],
  PENDING: ["Đang chờ xác nhận thanh toán", "Bạn có thể kiểm tra lại trạng thái của đơn này."],
  PAID: ["Thanh toán thành công", "Đơn AI Plus 30 ngày của bạn đã được xác nhận."],
  FAILED: ["Thanh toán không thành công", "VNPay đã xác nhận giao dịch không thành công."],
  GATEWAY_ERROR: ["Chưa xác nhận được thanh toán", "VNPay Sandbox đang trả lỗi đối soát."],
  ERROR: ["Chưa xem được giao dịch", "Bạn có thể thử kiểm tra lại."],
  MISSING: ["Thiếu mã giao dịch", "Đường dẫn trả về cần có mã giao dịch VNPay."],
};

export default function VnpayReturn() {
  const [params] = useSearchParams();
  const txnRef = params.get("vnp_TxnRef");
  const returnQuery = [...params.keys()].some((key) => key.startsWith("vnp_") && key !== "vnp_TxnRef")
    ? params.toString() : "";
  const dispatch = useDispatch();
  const notifiedTxn = useRef(null);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const current = result?.txnRef === txnRef && result.attempt === attempt ? result : null;
  const status = txnRef ? (current?.status ?? "LOADING") : "MISSING";

  useEffect(() => {
    if (!txnRef) return;
    let cancelled = false;
    let retryTimer;

    async function check(remaining) {
      try {
        const payment = returnQuery
          ? await postData("/api/payment/vnpay/confirm-return", { returnQuery })
          : await postData(`/api/payment/vnpay/orders/${encodeURIComponent(txnRef)}/reconcile`);
        if (cancelled) return;
        setResult({ ...payment, txnRef, attempt });
        if (payment.status === "PAID" && payment.plan) {
          dispatch(setUser(payment.plan));
          if (payment.plan.aiPlan === "PLUS" &&
            Date.parse(payment.plan.aiPlusExpiredAt) > Date.now() &&
            notifiedTxn.current !== txnRef) {
            notifiedTxn.current = txnRef;
            toast.success("Bạn đã nâng cấp gói AI Plus thành công.", { toastId: "ai-plus-upgrade" });
          }
        }
        if (payment.status === "PENDING" && remaining > 0) {
          retryTimer = setTimeout(() => check(remaining - 1), 11_000);
        }
      } catch (error) {
        if (cancelled) return;
        const data = error.response?.data;
        setResult({
          txnRef,
          attempt,
          status: data?.code === "VNPAY_QUERYDR_UNAVAILABLE" ? "GATEWAY_ERROR" : "ERROR",
          amountVnd: data?.amountVnd,
          message: data?.message,
        });
      }
    }

    check(2);
    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
    };
  }, [txnRef, attempt, returnQuery, dispatch]);

  const [title, description] = resultCopy[status] ?? resultCopy.ERROR;
  const awaiting = status === "LOADING" || status === "PENDING";
  const Icon = awaiting ? LuClock : status === "PAID" ? LuCircleCheck : LuCircleAlert;
  const color = awaiting ? "primary.main" : status === "PAID" ? "success.main" : "error.main";

  return (
    <Box component="main" sx={{ minHeight: "100dvh", display: "grid", placeItems: "center", p: 2 }}>
      <Paper variant="outlined" sx={{ width: "100%", maxWidth: 460, borderRadius: 4, p: { xs: 3, sm: 4 } }}>
        <Stack spacing={2}>
          <Stack spacing={1} role="status">
            <Box sx={{ color }}><Icon size={32} aria-hidden="true" /></Box>
            <Typography component="h1" variant="h5" fontWeight={700}>{title}</Typography>
            <Typography color="text.secondary">{current?.message || description}</Typography>
          </Stack>
          {current?.amountVnd && (
            <Typography fontWeight={600}>
              {new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(current.amountVnd)}
            </Typography>
          )}
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button component={Link} to="/chat" variant="contained">Về trang chat</Button>
            {(status === "PENDING" || status === "ERROR" || status === "GATEWAY_ERROR") && (
              <Button onClick={() => setAttempt((value) => value + 1)}>Kiểm tra lại</Button>
            )}
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}
