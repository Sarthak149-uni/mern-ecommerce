import { Card, CardContent, CardFooter } from "../ui/card";
import { Button } from "../ui/button";
import { brandOptionsMap, categoryOptionsMap } from "@/config";
import { Badge } from "../ui/badge";
import { Heart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { fetchPersonalization, toggleWishlist } from "@/store/shop/personalization-slice";
import { useToast } from "@/components/ui/use-toast";

const apiBase = import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL || "http://localhost:5000/api");
const formatPrice = (amount) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0,
}).format(Number(amount) || 0);

function ShoppingProductTile({ product, handleGetProductDetails, handleAddtoCart }) {
  const isAffiliate = product?.listingType === "affiliate";
  const merchantUrl = `${apiBase}/shop/products/out/${product?._id}`;
  const dispatch = useDispatch();
  const { wishlistIds } = useSelector((state) => state.shopPersonalization);
  const { toast } = useToast();
  const isWishlisted = wishlistIds.includes(String(product?._id));

  function handleWishlist(event) {
    event.stopPropagation();
    dispatch(toggleWishlist(String(product?._id))).then((result) => {
      if (result.meta.requestStatus === "fulfilled") {
        toast({ title: result.payload.wishlisted ? "Saved to your wishlist" : "Removed from your wishlist" });
        dispatch(fetchPersonalization());
      } else {
        toast({ title: "Could not update wishlist", description: result.payload || "Please sign in again and retry.", variant: "destructive" });
      }
    });
  }

  return (
    <Card className="group relative mx-auto w-full max-w-sm overflow-hidden rounded-2xl border-slate-200 bg-white shadow-[0_8px_28px_rgba(15,23,42,.045)] transition duration-300 hover:-translate-y-1.5 hover:border-slate-300 hover:shadow-[0_20px_42px_rgba(15,23,42,.12)]">
      <div className="relative cursor-pointer" onClick={() => handleGetProductDetails(product?._id)}>
        <div className="relative">
          <img src={product?.image || "https://placehold.co/600x600?text=Product"} alt={product?.title} className="h-[190px] w-full bg-slate-50 object-cover transition duration-700 group-hover:scale-[1.035] sm:h-[235px]" loading="lazy" />
          <button type="button" onClick={handleWishlist} aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"} aria-pressed={isWishlisted} className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-md transition hover:scale-105 hover:text-rose-600">
            <Heart className={`h-5 w-5 ${isWishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
          </button>
          {isAffiliate ? (
            <div className="absolute left-2 top-2 flex flex-wrap gap-1">
              <Badge className="bg-indigo-600">{product?.affiliateNetwork?.startsWith("Demo") ? "Demo link" : "Affiliate pick"}</Badge>
              {product?.sourceProvider === "flipkart" && product?.sourceInStock === false && <Badge variant="destructive">Reported unavailable</Badge>}
            </div>
          ) : product?.totalStock === 0 ? (
            <Badge className="absolute left-2 top-2 bg-red-500">Out of stock</Badge>
          ) : product?.salePrice > 0 ? (
            <Badge className="absolute left-2 top-2 bg-red-500">Sale</Badge>
          ) : null}
        </div>
        <CardContent className="p-3.5 sm:p-4">
          <h2 className="mb-2 line-clamp-2 min-h-14 text-base font-bold">{product?.title}</h2>
          <div className="mb-2 flex items-center justify-between gap-2 text-sm text-muted-foreground">
            <span>{categoryOptionsMap[product?.category] || product?.category}</span>
            <span>{brandOptionsMap[product?.brand] || product?.brand}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-lg font-bold text-primary ${product?.salePrice > 0 ? "text-muted-foreground line-through" : ""}`}>{formatPrice(product?.price)}</span>
            {product?.salePrice > 0 && <span className="text-lg font-bold text-primary">{formatPrice(product?.salePrice)}</span>}
          </div>
          {isAffiliate && <p className="mt-2 text-xs text-muted-foreground">Sold by {product?.merchantName || "partner merchant"}{product?.sourceProvider === "flipkart" && product?.sourceLastSyncedAt ? ` · Updated ${new Date(product.sourceLastSyncedAt).toLocaleDateString("en-IN")}` : ""}</p>}
        </CardContent>
      </div>
      <CardFooter className="px-3.5 pb-3.5 pt-0 sm:px-4 sm:pb-4">
        {isAffiliate ? (
          <Button asChild className="w-full">
            <a href={merchantUrl} target="_blank" rel="sponsored nofollow noopener noreferrer">View at {product?.merchantName || "merchant"}</a>
          </Button>
        ) : product?.totalStock === 0 ? (
          <Button className="w-full" disabled>Out of Stock</Button>
        ) : (
          <Button onClick={() => handleAddtoCart(product?._id, product?.totalStock)} className="w-full">Add to cart</Button>
        )}
      </CardFooter>
    </Card>
  );
}

export default ShoppingProductTile;
