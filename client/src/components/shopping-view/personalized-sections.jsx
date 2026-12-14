import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Heart, History, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fetchPersonalization } from "@/store/shop/personalization-slice";
import { fetchProductDetails } from "@/store/shop/products-slice";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { useToast } from "@/components/ui/use-toast";
import ShoppingProductTile from "@/components/shopping-view/product-tile";
import ProductDetailsDialog from "@/components/shopping-view/product-details";

function ProductGrid({ products, onOpen, onAdd, emptyText }) {
  if (!products?.length) return <div className="rounded-2xl border border-dashed border-slate-200 px-5 py-10 text-center text-sm text-slate-500">{emptyText}</div>;
  return <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{products.map((product) => (
    <ShoppingProductTile key={product._id} product={product} handleGetProductDetails={onOpen} handleAddtoCart={onAdd} />
  ))}</div>;
}

function PersonalizedSections({ variant = "home" }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { wishlist, recentlyViewed, recommendations, isLoading } = useSelector((state) => state.shopPersonalization);
  const { productDetails } = useSelector((state) => state.shopProducts);
  const { toast } = useToast();
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);

  useEffect(() => {
    dispatch(fetchPersonalization());
  }, [dispatch]);

  useEffect(() => {
    if (productDetails) setOpenDetailsDialog(true);
  }, [productDetails]);

  function openProduct(productId) {
    dispatch(fetchProductDetails(productId));
  }

  function addProductToCart(productId, totalStock) {
    dispatch(addToCart({ userId: user?.id, productId, quantity: 1 })).then((result) => {
      if (result?.payload?.success) {
        dispatch(fetchCartItems(user?.id));
        toast({ title: "Product added to cart" });
      } else {
        toast({ title: "Unable to add product", description: result?.payload?.message || "Please try again.", variant: "destructive" });
      }
    });
  }

  const content = (
    <div className="space-y-8">
      <section>
        <div className="mb-5 flex items-end justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Picked around your interests</p><h2 className="mt-2 text-2xl font-black">{variant === "home" ? "Recommended for you" : "Your wishlist"}</h2><p className="mt-1 text-sm text-slate-500">{variant === "home" ? "Suggestions shaped by products you save and explore." : "Products you have saved to revisit later."}</p></div>
          {variant === "home" && <Button variant="ghost" size="sm" onClick={() => navigate("/shop/account?tab=wishlist")}>View saved <Heart className="ml-1 h-4 w-4" /></Button>}
        </div>
        <ProductGrid products={variant === "home" ? recommendations : wishlist} onOpen={openProduct} onAdd={addProductToCart} emptyText={isLoading ? "Finding products for you…" : variant === "home" ? "Explore a few products and save your favourites to build recommendations." : "Your wishlist is empty. Tap the heart on a product to save it here."} />
      </section>
      {variant === "home" && <section>
        <div className="mb-5 flex items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Pick up where you left off</p><h2 className="mt-2 text-2xl font-black">Recently viewed</h2><p className="mt-1 text-sm text-slate-500">Your latest product discoveries, ready when you are.</p></div><History className="h-6 w-6 text-slate-400" /></div>
        <ProductGrid products={recentlyViewed} onOpen={openProduct} onAdd={addProductToCart} emptyText="Products you open will appear here for quick access." />
      </section>}
      {variant === "account" && <section>
        <div className="mb-5 flex items-center gap-2"><History className="h-5 w-5 text-blue-700" /><div><h2 className="text-xl font-bold">Recently viewed</h2><p className="text-sm text-slate-500">Your browsing history across this account.</p></div></div>
        <ProductGrid products={recentlyViewed} onOpen={openProduct} onAdd={addProductToCart} emptyText="No recently viewed products yet." />
      </section>}
    </div>
  );

  return (
    <>
      {variant === "home" ? <div className="mx-auto max-w-7xl space-y-10 px-4 py-12">{content}</div> : <div className="space-y-8">{content}</div>}
      <ProductDetailsDialog open={openDetailsDialog} setOpen={setOpenDetailsDialog} productDetails={productDetails} />
    </>
  );
}

export default PersonalizedSections;
