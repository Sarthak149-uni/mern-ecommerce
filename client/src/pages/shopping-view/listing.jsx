import ProductFilter from "@/components/shopping-view/filter";
import ProductDetailsDialog from "@/components/shopping-view/product-details";
import ShoppingProductTile from "@/components/shopping-view/product-tile";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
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
import { ArrowUpDownIcon, PackageSearch, SlidersHorizontal, X, Sparkles } from "lucide-react";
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

  const quickCategories = [
    { id: "men", label: "Men", image: "https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=420&q=80" },
    { id: "women", label: "Women", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=420&q=80" },
    { id: "footwear", label: "Footwear", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=420&q=80" },
    { id: "electronics", label: "Electronics", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=420&q=80" },
    { id: "beauty", label: "Beauty", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=420&q=80" },
  ];

  return (
    <>
    <section className="relative isolate overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 -z-20 bg-[url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=2000&q=85')] bg-cover bg-center opacity-35" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-900/45" />
      <div className="mx-auto flex min-h-[250px] max-w-7xl flex-col justify-center px-5 py-12 sm:px-8 lg:min-h-[290px]">
        <p className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.28em] text-sky-200"><Sparkles className="h-4 w-4" /> The SHOP IT edit</p>
        <h1 className="max-w-2xl text-4xl font-black leading-[1.02] tracking-tight sm:text-5xl">Find your next<br/><span className="text-sky-200">favourite thing.</span></h1>
        <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">Explore a considered mix of everyday essentials, standout styles and useful tech — all in one place.</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {quickCategories.map((item) => <button key={item.id} type="button" onClick={() => { setFilters({ category: [item.id] }); sessionStorage.setItem("filters", JSON.stringify({ category: [item.id] })); }} className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 py-1.5 pl-1.5 pr-4 text-xs font-semibold text-white backdrop-blur transition hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/20">
            <img src={item.image} alt="" className="h-7 w-7 rounded-full object-cover" />{item.label}
          </button>)}
        </div>
      </div>
    </section>
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-blue-700">Curated discovery</p><h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">Explore products</h2><p className="mt-1 text-sm text-slate-500">Find the right pick with filters, categories and sorting.</p></div>
        <Sheet>
          <SheetTrigger asChild><Button variant="outline" className="gap-2 rounded-xl md:hidden"><SlidersHorizontal className="h-4 w-4"/> Filters {activeFilters.length > 0 && <span className="rounded-full bg-slate-950 px-2 py-0.5 text-[10px] text-white">{activeFilters.length}</span>}</Button></SheetTrigger>
          <SheetContent side="left" className="w-[min(88vw,360px)] overflow-y-auto p-0"><ProductFilter filters={filters} handleFilter={handleFilter}/></SheetContent>
        </Sheet>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[230px_minmax(0,1fr)]">
      <aside className="hidden md:block"><div className="sticky top-24"><ProductFilter filters={filters} handleFilter={handleFilter}/></div></aside>
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_14px_45px_rgba(15,23,42,.055)]">
        <div className="flex flex-col gap-4 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-extrabold text-slate-950">The collection</h1>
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
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 bg-slate-50/80 px-4 py-3">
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
          <div className="grid grid-cols-2 gap-3 p-3 sm:gap-4 sm:p-5 lg:grid-cols-3 xl:grid-cols-4">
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
          <div className="grid grid-cols-2 gap-3 p-3 sm:gap-4 sm:p-5 lg:grid-cols-3 xl:grid-cols-4">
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
    </div>
    </>
  );
}

export default ShoppingListing;
