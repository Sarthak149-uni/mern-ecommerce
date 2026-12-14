import ProductFilter from "@/components/shopping-view/filter";
import ProductDetailsDialog from "@/components/shopping-view/product-details";
import ShoppingProductTile from "@/components/shopping-view/product-tile";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/use-toast";
import { filterOptions, sortOptions } from "@/config";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import {
  fetchAllFilteredProducts,
  fetchProductDetails,
} from "@/store/shop/products-slice";
import { ArrowUpDownIcon, PackageSearch, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";

function createSearchParamsHelper(filterParams) {
  const queryParams = [];

  for (const [key, value] of Object.entries(filterParams)) {
    if (Array.isArray(value) && value.length > 0) {
      queryParams.push(`${key}=${encodeURIComponent(value.join(","))}`);
    }
  }

  return queryParams.join("&");
}

function ShoppingListing() {
  const dispatch = useDispatch();
  const { productList, productDetails, isLoading } = useSelector(
    (state) => state.shopProducts
  );
  const { cartItems } = useSelector((state) => state.shopCart);
  const { user } = useSelector((state) => state.auth);
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState("price-lowtohigh");
  const [searchParams, setSearchParams] = useSearchParams();
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const { toast } = useToast();

  const categorySearchParam = searchParams.get("category");

  const activeFilters = useMemo(
    () =>
      Object.entries(filters).flatMap(([section, values]) =>
        (Array.isArray(values) ? values : []).map((value) => ({
          section,
          value,
          label:
            filterOptions[section]?.find((option) => option.id === value)?.label ||
            value,
        }))
      ),
    [filters]
  );

  function handleSort(value) {
    setSort(value);
  }

  function handleFilter(section, option) {
    setFilters((current) => {
      const nextValues = current[section] || [];
      const updatedValues = nextValues.includes(option)
        ? nextValues.filter((value) => value !== option)
        : [...nextValues, option];

      const nextFilters = { ...current };
      if (updatedValues.length) nextFilters[section] = updatedValues;
      else delete nextFilters[section];

      sessionStorage.setItem("filters", JSON.stringify(nextFilters));
      return nextFilters;
    });
  }

  function handleClearFilters() {
    setFilters({});
    sessionStorage.removeItem("filters");
    setSearchParams(new URLSearchParams(), { replace: true });
  }

  function handleGetProductDetails(productId) {
    dispatch(fetchProductDetails(productId));
  }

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

  useEffect(() => {
    const savedFilters = JSON.parse(sessionStorage.getItem("filters") || "{}");
    setSort("price-lowtohigh");
    setFilters(
      categorySearchParam && !Object.keys(savedFilters).length
        ? { category: [categorySearchParam] }
        : savedFilters
    );
  }, [categorySearchParam]);

  useEffect(() => {
    const queryString = createSearchParamsHelper(filters);
    setSearchParams(new URLSearchParams(queryString), { replace: true });
  }, [filters, setSearchParams]);

  useEffect(() => {
    dispatch(
      fetchAllFilteredProducts({
        filterParams: filters,
        sortParams: sort,
      })
    );
  }, [dispatch, sort, filters]);

  useEffect(() => {
    if (productDetails !== null) setOpenDetailsDialog(true);
  }, [productDetails]);

  return (
    <div className="container mx-auto grid grid-cols-1 gap-6 p-4 md:grid-cols-[220px_minmax(0,1fr)] md:p-6">
      <ProductFilter filters={filters} handleFilter={handleFilter} />

      <section className="min-w-0 overflow-hidden rounded-xl border bg-background shadow-sm">
        <div className="flex flex-col gap-4 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-extrabold">Discover products</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {isLoading
                ? "Finding products for you..."
                : `${productList?.length || 0} ${productList?.length === 1 ? "product" : "products"} found`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <ArrowUpDownIcon className="h-4 w-4" />
                  Sort by
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[210px]">
                <DropdownMenuRadioGroup value={sort} onValueChange={handleSort}>
                  {sortOptions.map((item) => (
                    <DropdownMenuRadioItem value={item.id} key={item.id}>
                      {item.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
            <span className="mr-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Active filters
            </span>
            {activeFilters.map((item) => (
              <Badge key={`${item.section}-${item.value}`} variant="secondary" className="gap-1 px-2 py-1">
                {item.label}
                <button
                  type="button"
                  aria-label={`Remove ${item.label} filter`}
                  onClick={() => handleFilter(item.section, item.value)}
                  className="ml-1 rounded-full outline-none hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            <Button variant="ghost" size="sm" onClick={handleClearFilters} className="h-7 px-2 text-xs">
              Clear all
            </Button>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="space-y-3">
                <Skeleton className="h-[220px] w-full rounded-lg" />
                <Skeleton className="h-5 w-4/5" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))}
          </div>
        ) : productList?.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {productList.map((product) => (
              <ShoppingProductTile
                key={product._id}
                handleGetProductDetails={handleGetProductDetails}
                product={product}
                handleAddtoCart={handleAddtoCart}
              />
            ))}
          </div>
        ) : (
          <div className="flex min-h-[360px] flex-col items-center justify-center px-6 py-12 text-center">
            <div className="mb-4 rounded-full bg-muted p-4">
              <PackageSearch className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-bold">No products found</h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {activeFilters.length
                ? "Try removing one or more filters to see more products."
                : "There are no products to display right now. Please check back soon."}
            </p>
            {activeFilters.length > 0 && (
              <Button onClick={handleClearFilters} variant="outline" className="mt-5">
                Clear filters
              </Button>
            )}
          </div>
        )}
      </section>

      <ProductDetailsDialog
        open={openDetailsDialog}
        setOpen={setOpenDetailsDialog}
        productDetails={productDetails}
      />
    </div>
  );
}

export default ShoppingListing;
