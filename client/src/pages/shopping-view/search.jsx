import ProductDetailsDialog from "@/components/shopping-view/product-details";
import ShoppingProductTile from "@/components/shopping-view/product-tile";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { fetchProductDetails } from "@/store/shop/products-slice";
import {
  getSearchResults,
  resetSearchResults,
} from "@/store/shop/search-slice";
import { Search, X, PackageSearch } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";

function SearchProducts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [keyword, setKeyword] = useState(() => searchParams.get("keyword") || "");
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const dispatch = useDispatch();
  const { searchResults, isLoading } = useSelector((state) => state.shopSearch);
  const { productDetails } = useSelector((state) => state.shopProducts);
  const { user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.shopCart);
  const { toast } = useToast();
  const normalizedKeyword = keyword.trim();

  useEffect(() => {
    const query = new URLSearchParams();
    if (normalizedKeyword) query.set("keyword", normalizedKeyword);
    setSearchParams(query, { replace: true });

    if (normalizedKeyword.length < 4) {
      dispatch(resetSearchResults());
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      dispatch(getSearchResults(normalizedKeyword));
    }, 450);

    return () => window.clearTimeout(timeoutId);
  }, [normalizedKeyword, dispatch, setSearchParams]);

  function handleAddtoCart(productId, totalStock) {
    const items = cartItems.items || [];
    const existingItem = items.find((item) => item.productId === productId);

    if (existingItem && existingItem.quantity + 1 > totalStock) {
      toast({
        title: `Only ${existingItem.quantity} quantity can be added for this item`,
        variant: "destructive",
      });
      return;
    }

    dispatch(
      addToCart({
        userId: user?.id,
        productId,
        quantity: 1,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchCartItems(user?.id));
        toast({ title: "Product is added to cart" });
      }
    });
  }

  function handleGetProductDetails(productId) {
    dispatch(fetchProductDetails(productId));
  }

  useEffect(() => {
    if (productDetails !== null) setOpenDetailsDialog(true);
  }, [productDetails]);

  const hasSearchTerm = normalizedKeyword.length >= 4;

  return (
    <main className="container mx-auto px-4 py-8 md:px-6">
      <section className="mx-auto mb-8 max-w-3xl">
        <div className="mb-3 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Find your next favourite
          </p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            Search products
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Search by product name, brand, category or description.
          </p>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={keyword}
            name="keyword"
            aria-label="Search products"
            onChange={(event) => setKeyword(event.target.value)}
            className="h-14 rounded-xl pl-12 pr-12 text-base shadow-sm"
            placeholder="Try headphones, sneakers, skincare..."
          />
          {keyword && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Clear search"
              onClick={() => setKeyword("")}
              className="absolute right-2 top-1/2 h-10 w-10 -translate-y-1/2"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Enter at least 4 characters to start searching.
        </p>
      </section>

      {hasSearchTerm && (
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {isLoading
              ? `Searching for “${normalizedKeyword}”...`
              : `${searchResults.length} ${searchResults.length === 1 ? "result" : "results"} for “${normalizedKeyword}”`}
          </p>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="space-y-3">
              <Skeleton className="h-[240px] w-full rounded-lg" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
      ) : !hasSearchTerm ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center">
          <Search className="mb-3 h-8 w-8 text-muted-foreground" />
          <h2 className="font-semibold">What are you looking for?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Start typing to explore the SHOP IT catalogue.
          </p>
        </div>
      ) : searchResults.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {searchResults.map((product) => (
            <ShoppingProductTile
              key={product._id}
              handleAddtoCart={handleAddtoCart}
              product={product}
              handleGetProductDetails={handleGetProductDetails}
            />
          ))}
        </div>
      ) : (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center">
          <PackageSearch className="mb-3 h-9 w-9 text-muted-foreground" />
          <h2 className="text-xl font-bold">No matching products</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            We couldn’t find anything for “{normalizedKeyword}”. Try another product name, brand or category.
          </p>
          <Button variant="outline" className="mt-5" onClick={() => setKeyword("")}>
            Clear search
          </Button>
        </div>
      )}

      <ProductDetailsDialog
        open={openDetailsDialog}
        setOpen={setOpenDetailsDialog}
        productDetails={productDetails}
      />
    </main>
  );
}

export default SearchProducts;
