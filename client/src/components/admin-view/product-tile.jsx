import { Image as ImageIcon } from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardContent, CardFooter } from "../ui/card";

const formatPrice = (amount) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(amount) || 0);

function AdminProductTile({ product, setFormData, setOpenCreateProductsDialog, setCurrentEditedId, handleDelete }) {
  return (
    <Card className="admin-product-card w-full max-w-sm mx-auto overflow-hidden">
      <div className="admin-product-image">
        {product?.image ? (
          <img
            src={product.image}
            alt={product?.title || "Product"}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.style.display = "none";
              const fallback = event.currentTarget.nextElementSibling;
              if (fallback) fallback.style.display = "flex";
            }}
          />
        ) : null}
        <div className="admin-product-image-fallback" style={{ display: product?.image ? "none" : "flex" }}>
          <ImageIcon size={34} />
          <span>Product image not added</span>
        </div>
        <span className="admin-product-type">
          {product?.listingType === "affiliate" ? "Affiliate" : "Inventory"}
        </span>
      </div>
      <CardContent className="pt-4">
        <div className="flex justify-between gap-2 items-start">
          <h2 className="admin-product-title text-base font-bold">{product?.title}</h2>
        </div>
        <p className="admin-product-muted mt-2 text-sm">{product?.category} · {product?.brand}</p>
        <p className="admin-product-price mt-2 font-semibold">{formatPrice(product?.price)}</p>
        {product?.listingType === "affiliate" && (
          <p className="admin-product-muted mt-1 text-xs">
            Merchant: {product?.merchantName} · {product?.affiliateClicks || 0} outbound clicks
          </p>
        )}
      </CardContent>
      <CardFooter className="admin-product-footer flex justify-between">
        <Button onClick={() => {
          setOpenCreateProductsDialog(true);
          setCurrentEditedId(product?._id);
          setFormData({
            ...product,
            price: String(product.price),
            salePrice: String(product.salePrice || 0),
            totalStock: String(product.totalStock || 0),
          });
        }}>Edit</Button>
        <Button variant="destructive" onClick={() => handleDelete(product?._id)}>Delete</Button>
      </CardFooter>
    </Card>
  );
}
export default AdminProductTile;
