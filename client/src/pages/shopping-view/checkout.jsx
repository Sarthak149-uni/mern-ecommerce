import Address from "@/components/shopping-view/address";
import img from "../../assets/account.jpg";
import { useDispatch, useSelector } from "react-redux";
import UserCartItemsContent from "@/components/shopping-view/cart-items-content";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createNewOrder, resetCheckout } from "@/store/shop/order-slice";
import { useToast } from "@/components/ui/use-toast";

function ShoppingCheckout() {
  const { cartItems } = useSelector((state) => state.shopCart);
  const { isLoading } = useSelector((state) => state.shopOrder);
  const [currentSelectedAddress, setCurrentSelectedAddress] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();
  const items = Array.isArray(cartItems?.items) ? cartItems.items : [];

  const totalCartAmount = items.reduce((sum, item) => {
    const unitPrice = Number(item?.salePrice) > 0 ? Number(item.salePrice) : Number(item?.price);
    return sum + (Number.isFinite(unitPrice) ? unitPrice : 0) * Number(item?.quantity || 0);
  }, 0);

  async function handlePlaceCodOrder() {
    if (items.length === 0 || !cartItems?._id) {
      toast({ title: "Your cart is empty. Please add items to proceed.", variant: "destructive" });
      return;
    }
    if (!currentSelectedAddress?._id) {
      toast({ title: "Please select a delivery address to proceed.", variant: "destructive" });
      return;
    }

    try {
      const result = await dispatch(createNewOrder({
        cartId: cartItems._id,
        addressInfo: { addressId: currentSelectedAddress._id },
        paymentMethod: "cod",
      })).unwrap();

      if (!result?.success) {
        throw new Error(result?.message || "Unable to place your order.");
      }

      dispatch(resetCheckout());
      toast({
        title: "Order placed successfully",
        description: "Your Cash on Delivery order has been confirmed.",
      });
      navigate("/shop/account");
    } catch (error) {
      toast({
        title: "Unable to place order",
        description: error?.message || "Please check your connection and try again.",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="flex flex-col">
      <div className="relative h-[300px] w-full overflow-hidden">
        <img src={img} alt="Checkout banner" className="h-full w-full object-cover object-center" />
      </div>
      <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">
        <Address
          selectedId={currentSelectedAddress}
          setCurrentSelectedAddress={setCurrentSelectedAddress}
        />
        <div className="flex flex-col gap-4">
          {items.map((item) => (
            <UserCartItemsContent
              key={item.productId?._id || item.productId}
              cartItem={item}
            />
          ))}
          <div className="mt-8 space-y-4">
            <div className="flex justify-between">
              <span className="font-bold">Estimated total</span>
              <span className="font-bold">${totalCartAmount.toFixed(2)}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Final prices and stock availability are verified by the server when your order is created.
            </p>
          </div>
          <div className="mt-4 space-y-2">
            <Button
              onClick={handlePlaceCodOrder}
              disabled={isLoading || items.length === 0}
              className="w-full"
            >
              {isLoading ? "Placing order..." : "Place order — Cash on Delivery"}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Pay when your order is delivered. Online payments will be available after gateway setup.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ShoppingCheckout;
