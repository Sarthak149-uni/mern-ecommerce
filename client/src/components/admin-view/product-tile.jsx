import { Button } from "../ui/button";
import { Card, CardContent, CardFooter } from "../ui/card";

const formatPrice = (amount) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(amount) || 0);

function AdminProductTile({ product, setFormData, setOpenCreateProductsDialog, setCurrentEditedId, handleDelete }) {
  return (
    <Card className="w-full max-w-sm mx-auto overflow-hidden">
      <img src={product?.image || "https://placehold.co/600x600?text=Product"} alt={product?.title} className="w-full h-[220px] object-cover" loading="lazy" />
      <CardContent className="pt-4">
        <div className="flex justify-between gap-2 items-start"><h2 className="text-base font-bold">{product?.title}</h2><span className="text-xs rounded bg-slate-100 px-2 py-1">{product?.listingType === "affiliate" ? "Affiliate" : "Inventory"}</span></div>
        <p className="mt-2 text-sm text-muted-foreground">{product?.category} · {product?.brand}</p>
        <p className="mt-2 font-semibold">{formatPrice(product?.price)}</p>
        {product?.listingType === "affiliate" && <p className="mt-1 text-xs text-muted-foreground">Merchant: {product?.merchantName} · {product?.affiliateClicks || 0} outbound clicks</p>}
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button onClick={() => { setOpenCreateProductsDialog(true); setCurrentEditedId(product?._id); setFormData({ ...product, price: String(product.price), salePrice: String(product.salePrice || 0), totalStock: String(product.totalStock || 0) }); }}>Edit</Button>
        <Button variant="destructive" onClick={() => handleDelete(product?._id)}>Delete</Button>
      </CardFooter>
    </Card>
  );
}
export default AdminProductTile;
