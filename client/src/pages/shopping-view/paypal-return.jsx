import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { capturePayment, resetCheckout } from "@/store/shop/order-slice";
import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

function PaypalReturnPage() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const startedRef = useRef(false);
  const [status, setStatus] = useState("processing");
  const [message, setMessage] = useState("Confirming your payment with PayPal. Please keep this page open.");

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const params = new URLSearchParams(location.search);
    const paymentId = params.get("paymentId");
    const payerId = params.get("PayerID");
    let orderId = null;

    try {
      orderId = sessionStorage.getItem("currentOrderId");
      if (orderId) orderId = JSON.parse(orderId);
    } catch (_error) {
      orderId = null;
    }

    if (!paymentId || !payerId || !orderId) {
      setStatus("failed");
      setMessage("We could not verify the PayPal return details. Your order has not been marked as paid.");
      return;
    }

    dispatch(capturePayment({ paymentId, payerId, orderId }))
      .unwrap()
      .then((result) => {
        if (!result?.success) throw new Error(result?.message || "Payment confirmation failed.");
        sessionStorage.removeItem("currentOrderId");
        dispatch(resetCheckout());
        setStatus("success");
        setMessage("Your payment has been confirmed and your order is placed.");
        navigate("/shop/payment-success", { replace: true });
      })
      .catch((error) => {
        dispatch(resetCheckout());
        setStatus("failed");
        setMessage(error?.message || error || "Payment confirmation failed. Please contact support before trying to pay again.");
      });
  }, [dispatch, location.search, navigate]);

  return (
    <Card className="mx-auto mt-10 w-full max-w-xl p-6">
      <CardHeader>
        <CardTitle>
          {status === "processing" ? "Processing PayPal payment" : status === "success" ? "Payment confirmed" : "Payment confirmation needs attention"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p role="status">{message}</p>
        {status === "failed" ? (
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => navigate("/shop/account")}>View my orders</Button>
            <Button variant="outline" onClick={() => navigate("/shop/home")}>Continue shopping</Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export default PaypalReturnPage;
