import { useState } from "react";
import { toast } from "react-toastify";
import { postData } from "../utils/api";

export default function usePlusCheckout() {
  const [isCreatingPayment, setIsCreatingPayment] = useState(false);

  async function startCheckout() {
    setIsCreatingPayment(true);
    try {
      const { paymentUrl } = await postData("/api/payment/vnpay/create-url");
      const checkoutUrl = new URL(paymentUrl);
      if (checkoutUrl.protocol !== "https:") throw new Error("Invalid checkout URL");
      window.location.assign(checkoutUrl.href);
    } catch (error) {
      toast.error(error.response?.data?.message || "Không thể mở trang thanh toán VNPay.");
    } finally {
      setIsCreatingPayment(false);
    }
  }

  return { isCreatingPayment, startCheckout };
}
