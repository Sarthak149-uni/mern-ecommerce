import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useEffect } from "react";
import { resetCheckout } from "@/store/shop/order-slice";

function PaypalCancelPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => { dispatch(resetCheckout()); }, [dispatch]);

  return (
    <Card className="mx-auto mt-10 w-full max-w-xl p-6">
      <CardHeader>
        <CardTitle>PayPal checkout was cancelled</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p>No payment confirmation was received. Your cart has not been cleared, so you can return to checkout when you are ready.</p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => navigate("/shop/checkout")}>Return to checkout</Button>
          <Button variant="outline" onClick={() => navigate("/shop/home")}>Continue shopping</Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default PaypalCancelPage;
