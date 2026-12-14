import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BabyIcon, CloudLightning, Dumbbell, Home, Laptop, Search, ShirtIcon,
  Sparkles, Store, UmbrellaIcon, WatchIcon, ArrowRight, BadgeCheck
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
  { id: "men", label: "Men", icon: ShirtIcon, note: "Everyday essentials", image: "https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=900&q=85" },
  { id: "women", label: "Women", icon: CloudLightning, note: "Style and lifestyle", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85" },
  { id: "kids", label: "Kids", icon: BabyIcon, note: "Little discoveries", image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85" },
  { id: "accessories", label: "Accessories", icon: WatchIcon, note: "The finishing touch", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85" },
  { id: "footwear", label: "Footwear", icon: UmbrellaIcon, note: "Step out in style", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85" },
  { id: "electronics", label: "Electronics", icon: Laptop, note: "Tech worth exploring", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85" },
  { id: "home-kitchen", label: "Home & Kitchen", icon: Home, note: "Make home yours", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=85" },
  { id: "beauty", label: "Beauty", icon: Sparkles, note: "Care and confidence", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85" },
  { id: "sports", label: "Sports & Fitness", icon: Dumbbell, note: "Move your way", image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=85" },
];
const brandsWithLogo = [
  { id: "nike", label: "Nike", logo: "https://cdn.simpleicons.org/nike/111827", alt: "Nike logo" },
  { id: "adidas", label: "Adidas", logo: "https://cdn.simpleicons.org/adidas/111827", alt: "Adidas logo" },
  { id: "puma", label: "Puma", logo: "https://cdn.simpleicons.org/puma/111827", alt: "Puma logo" },
  { id: "levi", label: "Levi's", logo: "https://cdn.simpleicons.org/levis/111827", alt: "Levi's logo" },
  { id: "zara", label: "Zara", logo: "https://cdn.simpleicons.org/zara/111827", alt: "Zara logo" },
  { id: "h&m", label: "H&M", logo: "https://cdn.simpleicons.org/hm/111827", alt: "H&M logo" },
];

function ShoppingHome() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const { productList, productDetails, isLoading } = useSelector((state) => state.shopProducts);
  const { recommendations, recentlyViewed } = useSelector((state) => state.shopPersonalization);
  const { featureImageList } = useSelector((state) => state.commonFeature);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();

  const personalizedProductIds = new Set([...(recommendations || []), ...(recentlyViewed || [])].map((product) => String(product?._id)).filter(Boolean));
  const discoveryProducts = [...new Map((productList || []).filter((product) => product?._id && !personalizedProductIds.has(String(product._id))).map((product) => [String(product._id), product])).values()].slice(0, 8);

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
      <section className="shop-hero relative isolate overflow-hidden bg-slate-950 text-white">
        {featureImageList?.length > 0 && <div className="shop-hero-backdrop" style={{ backgroundImage: `url(${featureImageList[currentSlide]?.image})` }} />}
        <div className="shop-hero-grid" />
        <div className="shop-hero-glow shop-hero-glow-one" />
        <div className="shop-hero-glow shop-hero-glow-two" />
        <div className="relative mx-auto grid min-h-[560px] max-w-7xl items-center gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[1.02fr_.98fr] lg:gap-4 lg:py-16">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.22em] text-blue-100 shadow-lg backdrop-blur-xl">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,.9)]" />
              Discover more. Choose better.
            </div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[.34em] text-sky-200">The everyday edit · SHOP IT</p>
            <h1 className="max-w-xl text-5xl font-black leading-[.98] tracking-[-.055em] sm:text-6xl xl:text-7xl">Your world.<br/><span className="shop-hero-gradient-text">Your next find.</span></h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-slate-300 sm:text-lg">A smarter space to explore fashion, tech and everyday essentials — with products and partner stores in one place.</p>
            <form onSubmit={handleSearch} className="shop-search-shell mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-white/15 bg-white p-2 shadow-2xl">
              <Search className="ml-3 h-5 w-5 shrink-0 text-slate-400" />
              <Input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search products, brands or categories" aria-label="Search products" className="h-12 border-0 text-slate-950 shadow-none focus-visible:ring-0" />
              <Button type="submit" className="h-12 shrink-0 rounded-xl bg-blue-700 px-5 hover:bg-blue-800">Search</Button>
            </form>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-emerald-300"/>Trusted merchant destinations</span>
              <span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4 text-sky-300"/>Personalised discovery</span>
              <span className="inline-flex items-center gap-2"><Store className="h-4 w-4 text-violet-300"/>Curated partner stores</span>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button onClick={() => navigate("/shop/listing")} className="h-12 rounded-xl bg-white px-6 font-bold text-slate-950 shadow-xl hover:bg-blue-50">Explore products <ArrowRight className="ml-2 h-4 w-4"/></Button>
              <Button variant="outline" onClick={() => navigate("/shop/search")} className="h-12 rounded-xl border-white/25 bg-white/5 px-6 text-white hover:bg-white/10">Discover something new</Button>
            </div>
          </div>
          <div className="shop-hero-stage relative mx-auto h-[360px] w-full max-w-[570px] sm:h-[440px] lg:h-[500px]" aria-label="Featured shopping categories">
            <div className="shop-orbit shop-orbit-one" />
            <div className="shop-orbit shop-orbit-two" />
            <div className="shop-hero-core"><span>SHOP</span><strong>IT.</strong><small>FIND YOUR NEXT</small></div>
            <div className="shop-float-card shop-float-card-main">
              <img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=90" alt="Red statement sneakers" />
              <div><span>THE DAILY ROTATION</span><strong>Step into something new</strong></div>
            </div>
            <div className="shop-float-card shop-float-card-watch">
              <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=85" alt="Minimal wristwatch" />
              <div><span>TIMELESS DETAILS</span><strong>Finish the look</strong></div>
            </div>
            <div className="shop-float-card shop-float-card-audio">
              <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=85" alt="Premium headphones" />
              <div><span>TECH & SOUND</span><strong>Find your frequency</strong></div>
            </div>
            <div className="shop-hero-sticker"><Sparkles className="h-4 w-4"/> Curated for discovery</div>
          </div>
        </div>
        {featureImageList?.length > 1 && <div className="absolute bottom-5 right-6 z-20 flex items-center gap-2">{featureImageList.map((slide,index)=><button key={slide?._id || index} type="button" onClick={()=>setCurrentSlide(index)} aria-label={`Show promotion ${index+1}`} className={`h-1.5 rounded-full transition-all ${index===currentSlide?"w-9 bg-white":"w-4 bg-white/40 hover:bg-white/70"}`} />)}</div>}
      </section>
      <div className="border-b border-amber-100 bg-amber-50 px-4 py-3 text-center text-xs leading-5 text-amber-950">Some product links may be affiliate links. SHOP IT may earn a commission from qualifying purchases at no extra cost to you. Prices and availability are set by each merchant.</div>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Explore your way</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">Shop by category</h2><p className="mt-2 text-sm text-slate-500">Jump straight into the things you love.</p></div><Button variant="ghost" onClick={() => navigate("/shop/listing")} className="w-fit">View all products <ArrowRight className="ml-2 h-4 w-4" /></Button></div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categoriesWithIcon.map((item) => <button key={item.id} type="button" onClick={() => handleNavigateToListingPage(item, "category")} className="shop-category-card group relative isolate min-h-[210px] overflow-hidden rounded-2xl text-left shadow-sm sm:min-h-[245px]"><img src={item.image} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 group-hover:scale-110"/><div className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/95 via-slate-950/25 to-transparent"/><span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md"><item.icon className="h-4 w-4"/></span><div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5"><p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-200">Explore collection</p><h3 className="mt-1 text-xl font-extrabold">{item.label}</h3><p className="mt-1 text-xs text-white/75">{item.note}</p></div><span className="shop-category-arrow absolute bottom-5 right-4 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white text-slate-950 opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100"><ArrowRight className="h-4 w-4"/></span></button>)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:pb-14">
        <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Popular labels</p><h2 className="mt-2 text-2xl font-black">Shop by brand</h2><p className="mt-1 text-sm text-slate-500">Explore collections from familiar names.</p></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {brandsWithLogo.map((brand) => <button key={brand.id} type="button" onClick={() => handleNavigateToListingPage(brand, "brand")} className="group flex min-h-[82px] items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4 text-left transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-50 p-2.5 transition group-hover:bg-blue-50"><img src={brand.logo} alt={brand.alt} loading="lazy" className="max-h-full max-w-full object-contain" /></span><span className="font-semibold">{brand.label}</span><ArrowRight className="ml-auto h-4 w-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-700" /></button>)}
        </div>
      </section>

      <PersonalizedSections variant="home" />

      <section className="border-y border-slate-100 bg-slate-50 px-4 py-12 sm:py-14">
        <div className="mx-auto max-w-7xl">
          <div className="mb-7 text-center"><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Shop our partner platforms</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">Stores you know. Finds you’ll love.</h2><p className="mt-2 text-sm text-slate-500">Explore partner merchants through tracked links.</p></div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {affiliateMerchants.map((merchant) => <a key={merchant.slug} href={`${import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL || "http://localhost:5000/api")}/shop/merchants/${merchant.slug}/out`} target="_blank" rel="sponsored nofollow noopener noreferrer" className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg sm:p-5"><div className="flex items-center gap-3"><span className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-xs font-black ${merchant.tone}`}><span>{merchant.initials}</span><img src={`https://www.google.com/s2/favicons?domain=${merchant.slug === "the-man-company" ? "themancompany.com" : merchant.slug === "dr-sheths" ? "drsheths.com" : merchant.slug === "dot-and-key" ? "dotandkey.com" : merchant.slug + ".com"}&sz=128`} alt={`${merchant.name} logo`} loading="lazy" className="absolute inset-2 h-8 w-8 object-contain" onError={(event) => { event.currentTarget.style.display = "none"; }} /></span><h3 className="font-bold">{merchant.name}</h3></div><p className="mt-3 text-xs leading-5 text-slate-500">{merchant.categories}</p><span className="mt-4 inline-flex items-center text-xs font-bold text-blue-700">Explore store <ArrowRight className="ml-1 h-3 w-3 transition group-hover:translate-x-1" /></span></a>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:py-14">
        <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Picked from the catalogue</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">Discover products</h2><p className="mt-2 text-sm text-slate-500">Browse products and follow through to the merchant to complete your purchase.</p></div><Button variant="outline" onClick={() => navigate("/shop/listing")}>Browse catalogue <ArrowRight className="ml-2 h-4 w-4" /></Button></div>
        {isLoading ? <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 8 }, (_, index) => <div key={index} className="space-y-3"><div className="h-52 animate-pulse rounded-xl bg-slate-100" /><div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" /><div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" /></div>)}</div> : discoveryProducts.length ? <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{discoveryProducts.map((product) => <ShoppingProductTile key={product._id} handleGetProductDetails={handleGetProductDetails} product={product} handleAddtoCart={handleAddtoCart} />)}</div> : <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-12 text-center"><p className="font-semibold">Products are being refreshed</p><p className="mt-1 text-sm text-slate-500">Please check back shortly or explore our partner stores.</p></div>}
      </section>

      <section className="bg-slate-950 px-4 py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">For creators and curators</p><h2 className="mt-2 text-2xl font-black">Your picks. Your storefront.</h2><p className="mt-2 max-w-xl text-sm text-slate-300">Create a branded affiliate storefront, organise your product recommendations and track outbound engagement.</p></div><Button onClick={() => navigate("/shop/store-dashboard")} className="bg-white text-slate-950 hover:bg-slate-100"><Store className="mr-2 h-4 w-4" />Create your store</Button></div>
      </section>
      <ProductDetailsDialog open={openDetailsDialog} setOpen={setOpenDetailsDialog} productDetails={productDetails} />
    </div>
  );
}
export default ShoppingHome;
