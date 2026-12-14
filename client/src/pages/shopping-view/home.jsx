import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Airplay, BabyIcon, ChevronLeftIcon, ChevronRightIcon, CloudLightning, Dumbbell,
  Heater, Images, Home, Laptop, Search, Shirt, ShirtIcon, ShoppingBasket,
  Sparkles, Store, UmbrellaIcon, WatchIcon, WashingMachine, ArrowRight, BadgeCheck
} from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllFilteredProducts, fetchProductDetails } from "@/store/shop/products-slice";
import ShoppingProductTile from "@/components/shopping-view/product-tile";
import { useNavigate } from "react-router-dom";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { useToast } from "@/components/ui/use-toast";
import ProductDetailsDialog from "@/components/shopping-view/product-details";
import { getFeatureImages } from "@/store/common-slice";
import PersonalizedSections from "@/components/shopping-view/personalized-sections";

const affiliateMerchants = [
  { slug: "myntra", name: "Myntra", categories: "Fashion, footwear & accessories", initials: "M", tone: "bg-pink-50 text-pink-700" },
  { slug: "flipkart", name: "Flipkart", categories: "Electronics, home, fashion & more", initials: "F", tone: "bg-amber-50 text-amber-700" },
  { slug: "ajio", name: "AJIO", categories: "Fashion & lifestyle", initials: "A", tone: "bg-slate-100 text-slate-900" },
  { slug: "dot-and-key", name: "Dot & Key", categories: "Skincare & beauty", initials: "D", tone: "bg-rose-50 text-rose-700" },
  { slug: "mcaffeine", name: "mCaffeine", categories: "Skincare & personal care", initials: "C", tone: "bg-orange-50 text-orange-700" },
  { slug: "the-man-company", name: "The Man Company", categories: "Men’s grooming", initials: "T", tone: "bg-blue-50 text-blue-700" },
  { slug: "nykaa", name: "Nykaa", categories: "Beauty, makeup & skincare", initials: "N", tone: "bg-purple-50 text-purple-700" },
  { slug: "dr-sheths", name: "Dr. Sheth’s", categories: "Skincare", initials: "S", tone: "bg-emerald-50 text-emerald-700" },
];
const categoriesWithIcon = [
  { id: "men", label: "Men", icon: ShirtIcon, note: "Everyday essentials" },
  { id: "women", label: "Women", icon: CloudLightning, note: "Style and lifestyle" },
  { id: "kids", label: "Kids", icon: BabyIcon, note: "Little discoveries" },
  { id: "accessories", label: "Accessories", icon: WatchIcon, note: "The finishing touch" },
  { id: "footwear", label: "Footwear", icon: UmbrellaIcon, note: "Step out in style" },
  { id: "electronics", label: "Electronics", icon: Laptop, note: "Tech worth exploring" },
  { id: "home-kitchen", label: "Home & Kitchen", icon: Home, note: "Make home yours" },
  { id: "beauty", label: "Beauty", icon: Sparkles, note: "Care and confidence" },
  { id: "sports", label: "Sports & Fitness", icon: Dumbbell, note: "Move your way" },
];
const brandsWithIcon = [
  { id: "nike", label: "Nike", icon: Shirt }, { id: "adidas", label: "Adidas", icon: WashingMachine },
  { id: "puma", label: "Puma", icon: ShoppingBasket }, { id: "levi", label: "Levi's", icon: Airplay },
  { id: "zara", label: "Zara", icon: Images }, { id: "h&m", label: "H&M", icon: Heater },
];

function ShoppingHome() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const { productList, productDetails, isLoading } = useSelector((state) => state.shopProducts);
  const { featureImageList } = useSelector((state) => state.commonFeature);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();

  function handleNavigateToListingPage(item, section) {
    sessionStorage.setItem("filters", JSON.stringify({ [section]: [item.id] }));
    navigate("/shop/listing");
  }
  function handleGetProductDetails(productId) { dispatch(fetchProductDetails(productId)); }
  function handleAddtoCart(productId) {
    dispatch(addToCart({ userId: user?.id, productId, quantity: 1 })).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchCartItems(user?.id));
        toast({ title: "Product is added to cart" });
      }
    });
  }
  function handleSearch(event) {
    event.preventDefault();
    const value = searchTerm.trim();
    if (value) navigate("/shop/search?keyword=" + encodeURIComponent(value));
    else navigate("/shop/search");
  }

  useEffect(() => {
    if (productDetails !== null) setOpenDetailsDialog(true);
  }, [productDetails]);
  useEffect(() => {
    dispatch(fetchAllFilteredProducts({ filterParams: {}, sortParams: "price-lowtohigh" }));
    dispatch(getFeatureImages());
  }, [dispatch]);
  useEffect(() => {
    if (featureImageList.length < 2) return undefined;
    const timer = window.setInterval(() => setCurrentSlide((slide) => (slide + 1) % featureImageList.length), 7000);
    return () => window.clearInterval(timer);
  }, [featureImageList]);

  return (
    <div className="min-h-screen bg-white text-slate-950">
      {featureImageList?.length > 0 ? (
        <section className="relative h-[340px] overflow-hidden bg-slate-950 sm:h-[430px]">
          {featureImageList.map((slide, index) => <img key={slide?._id || index} src={slide?.image} alt={`SHOP IT promotion ${index + 1}`} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${index === currentSlide ? "opacity-100" : "opacity-0"}`} />)}
          {featureImageList.length > 1 && <>
            <Button variant="outline" size="icon" onClick={() => setCurrentSlide((currentSlide - 1 + featureImageList.length) % featureImageList.length)} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90" aria-label="Previous promotion"><ChevronLeftIcon className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" onClick={() => setCurrentSlide((currentSlide + 1) % featureImageList.length)} className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90" aria-label="Next promotion"><ChevronRightIcon className="h-4 w-4" /></Button>
          </>}
        </section>
      ) : (
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 px-4 py-16 text-center text-white sm:py-24">
          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-indigo-400/10 blur-3xl" />
          <div className="relative mx-auto max-w-3xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.32em] text-blue-200 sm:text-sm">A better way to discover</p>
            <h1 className="text-4xl font-black tracking-tight sm:text-6xl">Find your next <span className="text-blue-300">favourite.</span></h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">Explore products, compare discoveries and shop from stores you already trust.</p>
            <form onSubmit={handleSearch} className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl bg-white p-2 shadow-2xl">
              <Search className="ml-3 h-5 w-5 shrink-0 text-slate-400" />
              <Input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search products, brands or categories" aria-label="Search products" className="h-11 border-0 text-slate-950 shadow-none focus-visible:ring-0" />
              <Button type="submit" className="h-11 shrink-0 rounded-xl bg-blue-700 px-5 hover:bg-blue-800">Search</Button>
            </form>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-300"><span className="inline-flex items-center gap-1"><BadgeCheck className="h-4 w-4 text-emerald-300" />Trusted merchant destinations</span><span>·</span><span>Clear affiliate disclosures</span><span>·</span><span>One place to discover</span></div>
          </div>
        </section>
      )}
      <div className="border-b border-amber-100 bg-amber-50 px-4 py-3 text-center text-xs leading-5 text-amber-950">Some product links may be affiliate links. SHOP IT may earn a commission from qualifying purchases at no extra cost to you. Prices and availability are set by each merchant.</div>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Explore your way</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">Shop by category</h2><p className="mt-2 text-sm text-slate-500">Jump straight into the things you love.</p></div><Button variant="ghost" onClick={() => navigate("/shop/listing")} className="w-fit">View all products <ArrowRight className="ml-2 h-4 w-4" /></Button></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categoriesWithIcon.map((item) => <Card key={item.id} role="button" tabIndex={0} onClick={() => handleNavigateToListingPage(item, "category")} onKeyDown={(event) => event.key === "Enter" && handleNavigateToListingPage(item, "category")} className="group cursor-pointer rounded-2xl border-slate-200 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"><CardContent className="p-4 sm:p-5"><span className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition group-hover:bg-blue-50 group-hover:text-blue-700"><item.icon className="h-5 w-5" /></span><h3 className="font-bold">{item.label}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{item.note}</p></CardContent></Card>)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:pb-14">
        <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Popular labels</p><h2 className="mt-2 text-2xl font-black">Shop by brand</h2><p className="mt-1 text-sm text-slate-500">Explore collections from familiar names.</p></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {brandsWithIcon.map((brand) => <button key={brand.id} type="button" onClick={() => handleNavigateToListingPage(brand, "brand")} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700"><brand.icon className="h-5 w-5" /></span><span className="font-semibold">{brand.label}</span></button>)}
        </div>
      </section>

      <PersonalizedSections variant="home" />

      <section className="border-y border-slate-100 bg-slate-50 px-4 py-12 sm:py-14">
        <div className="mx-auto max-w-7xl">
          <div className="mb-7 text-center"><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Shop our partner platforms</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">Stores you know. Finds you’ll love.</h2><p className="mt-2 text-sm text-slate-500">Explore partner merchants through tracked links.</p></div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {affiliateMerchants.map((merchant) => <a key={merchant.slug} href={`${import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL || "http://localhost:5000/api")}/shop/merchants/${merchant.slug}/out`} target="_blank" rel="sponsored nofollow noopener noreferrer" className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md sm:p-5"><div className="flex items-center gap-3"><span className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black ${merchant.tone}`}>{merchant.initials}</span><h3 className="font-bold">{merchant.name}</h3></div><p className="mt-3 text-xs leading-5 text-slate-500">{merchant.categories}</p><span className="mt-4 inline-flex items-center text-xs font-bold text-blue-700">Explore store <ArrowRight className="ml-1 h-3 w-3 transition group-hover:translate-x-1" /></span></a>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Picked from the catalogue</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">Discover products</h2><p className="mt-2 text-sm text-slate-500">Browse products and follow through to the merchant to complete your purchase.</p></div><Button variant="outline" onClick={() => navigate("/shop/listing")}>Browse catalogue <ArrowRight className="ml-2 h-4 w-4" /></Button></div>
        {isLoading ? <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 8 }, (_, index) => <div key={index} className="space-y-3"><div className="h-52 animate-pulse rounded-xl bg-slate-100" /><div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" /><div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" /></div>)}</div> : productList?.length ? <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{productList.slice(0, 8).map((product) => <ShoppingProductTile key={product._id} handleGetProductDetails={handleGetProductDetails} product={product} handleAddtoCart={handleAddtoCart} />)}</div> : <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-12 text-center"><p className="font-semibold">Products are being refreshed</p><p className="mt-1 text-sm text-slate-500">Please check back shortly or explore our partner stores.</p></div>}
      </section>

      <section className="bg-slate-950 px-4 py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">For creators and curators</p><h2 className="mt-2 text-2xl font-black">Your picks. Your storefront.</h2><p className="mt-2 max-w-xl text-sm text-slate-300">Create a branded affiliate storefront, organise your product recommendations and track outbound engagement.</p></div><Button onClick={() => navigate("/shop/store-dashboard")} className="bg-white text-slate-950 hover:bg-slate-100"><Store className="mr-2 h-4 w-4" />Create your store</Button></div>
      </section>
      <ProductDetailsDialog open={openDetailsDialog} setOpen={setOpenDetailsDialog} productDetails={productDetails} />
    </div>
  );
}
export default ShoppingHome;
