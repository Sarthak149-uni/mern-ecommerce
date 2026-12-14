import { Avatar, AvatarFallback } from "../ui/avatar";
import { Button } from "../ui/button";
import { Dialog, DialogContent } from "../ui/dialog";
import { Separator } from "../ui/separator";
import { Input } from "../ui/input";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { useToast } from "../ui/use-toast";
import { setProductDetails } from "@/store/shop/products-slice";
import { Label } from "../ui/label";
import StarRatingComponent from "../common/star-rating";
import { useEffect, useState } from "react";
import { addReview, getReviews } from "@/store/shop/review-slice";
import { fetchPersonalization, trackRecentlyViewed } from "@/store/shop/personalization-slice";

const apiBase = import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL || "http://localhost:5000/api");
const formatPrice = (amount) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0,
}).format(Number(amount) || 0);

function ProductDetailsDialog({ open, setOpen, productDetails }) {
  const [reviewMsg, setReviewMsg] = useState("");
  const [rating, setRating] = useState(0);
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.shopCart);
  const { reviews } = useSelector((state) => state.shopReview);
  const { toast } = useToast();
  const isAffiliate = productDetails?.listingType === "affiliate";

  function handleRatingChange(value) { setRating(value); }

  function handleAddToCart(productId, totalStock) {
    const items = cartItems.items || [];
    const existing = items.find((item) => item.productId === productId);
    if (existing && existing.quantity + 1 > totalStock) {
      toast({ title: `Only ${existing.quantity} quantity can be added for this item`, variant: "destructive" });
      return;
    }
    dispatch(addToCart({ userId: user?.id, productId, quantity: 1 })).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchCartItems(user?.id));
        toast({ title: "Product is added to cart" });
      }
    });
  }

  function handleDialogClose() {
    setOpen(false);
    dispatch(setProductDetails());
    setRating(0);
    setReviewMsg("");
  }

  function handleAddReview() {
    dispatch(addReview({
      productId: productDetails?._id, userId: user?.id, userName: user?.userName,
      reviewMessage: reviewMsg, reviewValue: rating,
    })).then((data) => {
      if (data.payload.success) {
        setRating(0); setReviewMsg("");
        dispatch(getReviews(productDetails?._id));
        toast({ title: "Review added successfully!" });
      }
    });
  }

  useEffect(() => {
    if (!productDetails?._id) return;
    if (!isAffiliate) dispatch(getReviews(productDetails._id));
    dispatch(trackRecentlyViewed(productDetails._id)).then((result) => {
      if (result.meta.requestStatus === "fulfilled") dispatch(fetchPersonalization());
    });
  }, [productDetails?._id, isAffiliate, dispatch]);

  const averageReview = reviews?.length
    ? reviews.reduce((sum, item) => sum + item.reviewValue, 0) / reviews.length : 0;

  return (
    <Dialog open={open} onOpenChange={handleDialogClose}>
      <DialogContent className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:p-10 max-w-[92vw] sm:max-w-[80vw] lg:max-w-[70vw] max-h-[90vh] overflow-y-auto">
        <div className="relative overflow-hidden rounded-lg">
          <img src={productDetails?.image || "https://placehold.co/600x600?text=Product"} alt={productDetails?.title} className="aspect-square w-full object-cover" />
        </div>
        <div>
          <div>
            {isAffiliate && <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-2">Partner product · external checkout</p>}
            <h1 className="text-2xl sm:text-3xl font-extrabold">{productDetails?.title}</h1>
            <p className="text-muted-foreground text-base sm:text-lg mb-5 mt-4">{productDetails?.description}</p>
          </div>
          <div className="flex items-center gap-3">
            <p className={`text-2xl font-bold text-primary ${productDetails?.salePrice > 0 ? "line-through" : ""}`}>{formatPrice(productDetails?.price)}</p>
            {productDetails?.salePrice > 0 && <p className="text-xl font-bold text-primary">{formatPrice(productDetails?.salePrice)}</p>}
          </div>
          {isAffiliate ? (
            <div className="mt-5 mb-5 space-y-3">
              <p className="text-sm text-muted-foreground">Merchant: <strong>{productDetails?.merchantName}</strong>. Price and availability may change on the merchant's website.</p>
              <Button asChild className="w-full">
                <a href={`${apiBase}/shop/products/out/${productDetails?._id}`} target="_blank" rel="sponsored nofollow noopener noreferrer">Continue to {productDetails?.merchantName || "merchant"}</a>
              </Button>
              <p className="text-xs text-muted-foreground">We may earn a commission from qualifying purchases through approved affiliate links. {productDetails?.affiliateNetwork?.startsWith("Demo") ? "This sample destination is not commission-enabled yet." : "The merchant processes the purchase and controls final price and availability."}</p>
            </div>
          ) : (
            <div className="mt-2 mb-5">
              <div className="flex items-center gap-2"><StarRatingComponent rating={averageReview} /><span className="text-muted-foreground">({averageReview.toFixed(2)})</span></div>
              {productDetails?.totalStock === 0 ? <Button className="w-full mt-4" disabled>Out of Stock</Button> : <Button className="w-full mt-4" onClick={() => handleAddToCart(productDetails?._id, productDetails?.totalStock)}>Add to Cart</Button>}
            </div>
          )}
          {!isAffiliate && <>
            <Separator />
            <div className="max-h-[260px] overflow-auto pt-5">
              <h2 className="text-xl font-bold mb-4">Reviews</h2>
              <div className="grid gap-5">
                {reviews?.length ? reviews.map((item) => (
                  <div className="flex gap-4" key={item?._id}>
                    <Avatar className="w-10 h-10 border"><AvatarFallback>{item?.userName?.[0]?.toUpperCase() || "U"}</AvatarFallback></Avatar>
                    <div className="grid gap-1"><h3 className="font-bold">{item?.userName}</h3><StarRatingComponent rating={item?.reviewValue} /><p className="text-muted-foreground">{item?.reviewMessage}</p></div>
                  </div>
                )) : <p className="text-muted-foreground">No reviews yet.</p>}
              </div>
              <div className="mt-8 flex flex-col gap-2">
                <Label>Write a review</Label>
                <StarRatingComponent rating={rating} handleRatingChange={handleRatingChange} />
                <Input value={reviewMsg} onChange={(event) => setReviewMsg(event.target.value)} placeholder="Write a review..." />
                <Button onClick={handleAddReview} disabled={!reviewMsg.trim() || !rating}>Submit</Button>
              </div>
            </div>
          </>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
export default ProductDetailsDialog;
