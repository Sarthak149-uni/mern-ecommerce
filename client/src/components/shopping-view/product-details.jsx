import { Avatar, AvatarFallback } from "../ui/avatar";
import { Button } from "../ui/button";
import { Dialog, DialogContent } from "../ui/dialog";
import { Separator } from "../ui/separator";
import { Input } from "../ui/input";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { useToast } from "../ui/use-toast";
import { fetchProductDetails, setProductDetails } from "@/store/shop/products-slice";
import { Label } from "../ui/label";
import StarRatingComponent from "../common/star-rating";
import { useEffect, useMemo, useState } from "react";
import { addReview, getReviews } from "@/store/shop/review-slice";
import { fetchPersonalization, trackRecentlyViewed } from "@/store/shop/personalization-slice";
import { ArrowUpRight, BadgeCheck, Heart, PackageCheck, Sparkles, Store } from "lucide-react";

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
  const { productList } = useSelector((state) => state.shopProducts);
  const { toast } = useToast();
  const isAffiliate = productDetails?.listingType === "affiliate";
  const currentPrice = productDetails?.salePrice > 0 ? productDetails.salePrice : productDetails?.price;
  const inStock = isAffiliate ? productDetails?.sourceInStock !== false : Number(productDetails?.totalStock) > 0;

  const relatedProducts = useMemo(() => {
    if (!productDetails?._id || !Array.isArray(productList)) return [];
    return productList
      .filter((item) => item?._id && String(item._id) !== String(productDetails._id))
      .filter((item) => (productDetails.category && item.category === productDetails.category)
        || (productDetails.brand && item.brand === productDetails.brand))
      .slice(0, 4);
  }, [productDetails?._id, productDetails?.category, productDetails?.brand, productList]);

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
      } else {
        toast({ title: "Unable to add product", description: data?.payload?.message || "Please try again.", variant: "destructive" });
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
      <DialogContent className="product-detail-dialog max-h-[94vh] max-w-[96vw] gap-0 overflow-y-auto rounded-[28px] border-0 bg-slate-50 p-0 shadow-2xl sm:max-w-[1120px]">
        <div className="grid min-h-0 grid-cols-1 lg:grid-cols-[1.02fr_.98fr]">
          <section className="product-detail-stage relative flex min-h-[360px] items-center justify-center overflow-hidden p-6 sm:min-h-[520px] sm:p-10">
            <div className="product-detail-stage-grid" />
            <div className="product-detail-stage-glow" />
            <div className="absolute left-5 top-5 z-10 flex flex-wrap gap-2 sm:left-7 sm:top-7">
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.18em] text-white/90 backdrop-blur-xl">
                {isAffiliate ? "Partner pick" : "SHOP IT selection"}
              </span>
              {productDetails?.salePrice > 0 && <span className="rounded-full bg-rose-500 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">Special price</span>}
            </div>
            <div className="product-detail-image-shell">
              <div className="product-detail-image-card">
                <img
                  src={productDetails?.image || "https://placehold.co/900x900?text=SHOP+IT"}
                  alt={productDetails?.title || "Product image"}
                  className="product-detail-image"
                />
              </div>
            </div>
            <div className="absolute bottom-5 left-5 right-5 z-10 flex items-end justify-between gap-3 sm:bottom-7 sm:left-7 sm:right-7">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[.25em] text-sky-200">Discover the details</p>
                <p className="mt-1 max-w-xs text-sm font-semibold text-white/90">A closer look at your next find.</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-3 text-white shadow-xl backdrop-blur-xl">
                <Sparkles className="h-5 w-5" />
              </div>
            </div>
          </section>

          <section className="min-w-0 bg-white px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {productDetails?.category && <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700">{productDetails.category}</span>}
              {productDetails?.brand && <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600">{productDetails.brand}</span>}
            </div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[.22em] text-blue-700">SHOP IT / Product overview</p>
            <h1 className="text-2xl font-black leading-tight tracking-tight text-slate-950 sm:text-3xl">{productDetails?.title}</h1>
            {productDetails?.description && <p className="mt-4 text-sm leading-7 text-slate-500">{productDetails.description}</p>}

            <div className="mt-6 flex flex-wrap items-end gap-x-3 gap-y-1">
              <p className="text-3xl font-black tracking-tight text-slate-950">{formatPrice(currentPrice)}</p>
              {productDetails?.salePrice > 0 && <p className="pb-1 text-base font-semibold text-slate-400 line-through">{formatPrice(productDetails?.price)}</p>}
              {productDetails?.salePrice > 0 && productDetails?.price > productDetails?.salePrice && (
                <span className="mb-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                  Save {Math.round(((productDetails.price - productDetails.salePrice) / productDetails.price) * 100)}%
                </span>
              )}
            </div>

            {!isAffiliate && (
              <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
                <StarRatingComponent rating={averageReview} />
                <span className="font-semibold text-slate-900">{averageReview.toFixed(1)}</span>
                <span className="text-slate-400">({reviews?.length || 0} reviews)</span>
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="product-detail-info-card">
                <span className="product-detail-info-icon"><Store className="h-4 w-4" /></span>
                <div><p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Sold by</p><p className="mt-1 truncate text-xs font-bold text-slate-800">{isAffiliate ? (productDetails?.merchantName || "Partner merchant") : "SHOP IT store"}</p></div>
              </div>
              <div className="product-detail-info-card">
                <span className="product-detail-info-icon"><PackageCheck className="h-4 w-4" /></span>
                <div><p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Availability</p><p className={`mt-1 text-xs font-bold ${inStock ? "text-emerald-700" : "text-rose-600"}`}>{inStock ? (isAffiliate ? "Check with merchant" : `${productDetails?.totalStock} in stock`) : "Currently unavailable"}</p></div>
              </div>
            </div>

            {isAffiliate ? (
              <div className="mt-6 space-y-3">
                <Button asChild disabled={productDetails?.sourceInStock === false} className="h-12 w-full rounded-xl bg-slate-950 font-bold text-white shadow-lg shadow-slate-900/15 hover:bg-blue-800">
                  <a href={`${apiBase}/shop/products/out/${productDetails?._id}`} target="_blank" rel="sponsored nofollow noopener noreferrer">
                    Continue to {productDetails?.merchantName || "merchant"} <ArrowUpRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
                <p className="text-xs leading-5 text-slate-400">This is a partner listing. The merchant handles checkout and confirms the final price and availability. SHOP IT may earn a commission from qualifying purchases.</p>
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                <Button className="h-12 w-full rounded-xl bg-slate-950 font-bold text-white shadow-lg shadow-slate-900/15 hover:bg-blue-800" disabled={!inStock} onClick={() => handleAddToCart(productDetails?._id, productDetails?.totalStock)}>
                  {inStock ? "Add to cart" : "Currently unavailable"}
                </Button>
                <p className="flex items-center justify-center gap-2 text-[11px] text-slate-400"><BadgeCheck className="h-3.5 w-3.5 text-emerald-600" /> Product information supplied by the store</p>
              </div>
            )}

            <Separator className="my-7" />
            <div className="grid grid-cols-2 gap-3">
              <div><p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Category</p><p className="mt-1 text-sm font-semibold text-slate-800">{productDetails?.category || "Not specified"}</p></div>
              <div><p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Brand</p><p className="mt-1 text-sm font-semibold text-slate-800">{productDetails?.brand || "Not specified"}</p></div>
            </div>

            {!isAffiliate && (
              <div className="mt-7">
                <div className="mb-4 flex items-center justify-between">
                  <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-700">Customer voices</p><h2 className="mt-1 text-lg font-extrabold text-slate-950">Reviews</h2></div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{reviews?.length || 0}</span>
                </div>
                <div className="product-detail-reviews max-h-40 space-y-4 overflow-y-auto pr-1">
                  {reviews?.length ? reviews.map((item) => (
                    <div className="flex gap-3" key={item?._id}>
                      <Avatar className="h-9 w-9 border border-slate-200"><AvatarFallback>{item?.userName?.[0]?.toUpperCase() || "U"}</AvatarFallback></Avatar>
                      <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-xs font-bold text-slate-800">{item?.userName}</h3><StarRatingComponent rating={item?.reviewValue} /></div><p className="mt-1 text-xs leading-5 text-slate-500">{item?.reviewMessage}</p></div>
                    </div>
                  )) : <p className="rounded-xl bg-slate-50 px-4 py-5 text-center text-xs text-slate-400">No reviews yet. Be the first to share your experience.</p>}
                </div>
                <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                  <Label className="text-xs font-bold text-slate-800">Share your experience</Label>
                  <div className="mt-2"><StarRatingComponent rating={rating} handleRatingChange={handleRatingChange} /></div>
                  <Input value={reviewMsg} onChange={(event) => setReviewMsg(event.target.value)} placeholder="What did you think about this product?" className="mt-3 bg-white" />
                  <Button className="mt-3 w-full rounded-xl" onClick={handleAddReview} disabled={!reviewMsg.trim() || !rating}>Submit review</Button>
                </div>
              </div>
            )}
          </section>
        </div>

        {relatedProducts.length > 0 && (
          <section className="border-t border-slate-200 bg-white px-5 py-7 sm:px-8">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-700">Keep exploring</p><h2 className="mt-1 text-xl font-black text-slate-950">Related finds</h2><p className="mt-1 text-xs text-slate-500">More from matching categories and brands.</p></div>
              <Heart className="h-5 w-5 text-slate-300" />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {relatedProducts.map((item) => (
                <button type="button" key={item._id} onClick={() => dispatch(fetchProductDetails(item._id))} className="product-related-card text-left">
                  <div className="product-related-image"><img src={item.image || "https://placehold.co/500x500?text=SHOP+IT"} alt={item.title || "Related product"} loading="lazy" /></div>
                  <div className="p-3"><p className="line-clamp-2 min-h-9 text-xs font-bold text-slate-800">{item.title}</p><p className="mt-2 text-sm font-black text-slate-950">{formatPrice(item.salePrice > 0 ? item.salePrice : item.price)}</p></div>
                </button>
              ))}
            </div>
          </section>
        )}
      </DialogContent>
    </Dialog>
  );
}
export default ProductDetailsDialog;
