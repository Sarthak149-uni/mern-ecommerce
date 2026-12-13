import { Card, CardContent, CardFooter } from "../ui/card";
import { Button } from "../ui/button";
import { brandOptionsMap, categoryOptionsMap } from "@/config";
import { Badge } from "../ui/badge";

const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const formatPrice = (amount) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0,
}).format(Number(amount) || 0);

function ShoppingProductTile({ product, handleGetProductDetails, handleAddtoCart }) {
  const isAffiliate = product?.listingType === "affiliate";
  const merchantUrl = `${apiBase}/shop/products/out/${product?._id}`;

  return (
    <Card className="w-full max-w-sm mx-auto overflow-hidden">
      <div onClick={() => handleGetProductDetails(product?._id)} className="cursor-pointer">
        <div className="relative">
          <img src={product?.image || "https://placehold.co/600x600?text=Product"} alt={product?.title} className="w-full h-[260px] object-cover" loading="lazy" />
          {isAffiliate ? (
            <div className="absolute top-2 left-2 flex flex-wrap gap-1">
              <Badge className="bg-indigo-600">{product?.affiliateNetwork?.startsWith("Demo") ? "Demo link" : "Affiliate pick"}</Badge>
              {product?.sourceProvider === "flipkart" && product?.sourceInStock === false && <Badge variant="destructive">Reported unavailable</Badge>}
            </div>
          ) : product?.totalStock === 0 ? (
            <Badge className="absolute top-2 left-2 bg-red-500">Out of stock</Badge>
          ) : product?.salePrice > 0 ? (
            <Badge className="absolute top-2 left-2 bg-red-500">Sale</Badge>
          ) : null}
        </div>
        <CardContent className="p-4">
          <h2 className="text-lg font-bold mb-2 line-clamp-2 min-h-14">{product?.title}</h2>
          <div className="flex justify-between gap-2 items-center mb-2 text-sm text-muted-foreground">
            <span>{categoryOptionsMap[product?.category] || product?.category}</span>
            <span>{brandOptionsMap[product?.brand] || product?.brand}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`${product?.salePrice > 0 ? "line-through text-muted-foreground" : ""} text-lg font-bold text-primary`}>{formatPrice(product?.price)}</span>
            {product?.salePrice > 0 && <span className="text-lg font-bold text-primary">{formatPrice(product?.salePrice)}</span>}
          </div>
          {isAffiliate && <p className="mt-2 text-xs text-muted-foreground">Sold by {product?.merchantName || "partner merchant"}{product?.sourceProvider === "flipkart" && product?.sourceLastSyncedAt ? ` · Updated ${new Date(product.sourceLastSyncedAt).toLocaleDateString("en-IN")}` : ""}</p>}
        </CardContent>
      </div>
      <CardFooter>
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
