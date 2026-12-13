import { Button } from "@/components/ui/button";
import {
  Airplay,
  BabyIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloudLightning,
  Heater,
  Images,
  Shirt,
  ShirtIcon,
  ShoppingBasket,
  UmbrellaIcon,
  WashingMachine,
  WatchIcon,
  Laptop,
  Home,
  Sparkles,
  Dumbbell,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAllFilteredProducts,
  fetchProductDetails,
} from "@/store/shop/products-slice";
import ShoppingProductTile from "@/components/shopping-view/product-tile";
import { useNavigate } from "react-router-dom";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { useToast } from "@/components/ui/use-toast";
import ProductDetailsDialog from "@/components/shopping-view/product-details";
import { getFeatureImages } from "@/store/common-slice";

const affiliateMerchants = [
  { slug: "myntra", name: "Myntra", categories: "Fashion, footwear & accessories" },
  { slug: "flipkart", name: "Flipkart", categories: "Electronics, home, fashion & more" },
  { slug: "ajio", name: "AJIO", categories: "Fashion & lifestyle" },
  { slug: "dot-and-key", name: "Dot & Key", categories: "Skincare & beauty" },
  { slug: "mcaffeine", name: "mCaffeine", categories: "Skincare & personal care" },
  { slug: "the-man-company", name: "The Man Company", categories: "Men’s grooming" },
  { slug: "nykaa", name: "Nykaa", categories: "Beauty, makeup & skincare" },
  { slug: "dr-sheths", name: "Dr. Sheth’s", categories: "Skincare" },
];

const categoriesWithIcon = [
  { id: "men", label: "Men", icon: ShirtIcon },
  { id: "women", label: "Women", icon: CloudLightning },
  { id: "kids", label: "Kids", icon: BabyIcon },
  { id: "accessories", label: "Accessories", icon: WatchIcon },
  { id: "footwear", label: "Footwear", icon: UmbrellaIcon },
  { id: "electronics", label: "Electronics", icon: Laptop },
  { id: "home-kitchen", label: "Home & Kitchen", icon: Home },
  { id: "beauty", label: "Beauty", icon: Sparkles },
  { id: "sports", label: "Sports & Fitness", icon: Dumbbell },
];

const brandsWithIcon = [
  { id: "nike", label: "Nike", icon: Shirt },
  { id: "adidas", label: "Adidas", icon: WashingMachine },
  { id: "puma", label: "Puma", icon: ShoppingBasket },
  { id: "levi", label: "Levi's", icon: Airplay },
  { id: "zara", label: "Zara", icon: Images },
  { id: "h&m", label: "H&M", icon: Heater },
];
function ShoppingHome() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { productList, productDetails } = useSelector(
    (state) => state.shopProducts
  );
  const { featureImageList } = useSelector((state) => state.commonFeature);

  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);

  const { user } = useSelector((state) => state.auth);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();

  function handleNavigateToListingPage(getCurrentItem, section) {
    sessionStorage.removeItem("filters");
    const currentFilter = {
      [section]: [getCurrentItem.id],
    };

    sessionStorage.setItem("filters", JSON.stringify(currentFilter));
    navigate(`/shop/listing`);
  }

  function handleGetProductDetails(getCurrentProductId) {
    dispatch(fetchProductDetails(getCurrentProductId));
  }

  function handleAddtoCart(getCurrentProductId) {
    dispatch(
      addToCart({
        userId: user?.id,
        productId: getCurrentProductId,
        quantity: 1,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchCartItems(user?.id));
        toast({
          title: "Product is added to cart",
        });
      }
    });
  }

  useEffect(() => {
    if (productDetails !== null) setOpenDetailsDialog(true);
  }, [productDetails]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prevSlide) => (prevSlide + 1) % featureImageList.length);
    }, 15000);

    return () => clearInterval(timer);
  }, [featureImageList]);

  useEffect(() => {
    dispatch(
      fetchAllFilteredProducts({
        filterParams: {},
        sortParams: "price-lowtohigh",
      })
    );
  }, [dispatch]);

  console.log(productList, "productList");

  useEffect(() => {
    dispatch(getFeatureImages());
  }, [dispatch]);

  return (
    <div className="flex flex-col min-h-screen">
      {featureImageList && featureImageList.length > 0 ? (
        <div className="relative w-full h-[420px] overflow-hidden bg-gray-100">
          {featureImageList.map((slide, index) => (
            <img
              src={slide?.image}
              key={slide?._id || index}
              alt={`Store promotion ${index + 1}`}
              className={`${index === currentSlide ? "opacity-100" : "opacity-0"} absolute inset-0 w-full h-full object-cover transition-opacity duration-1000`}
            />
          ))}
          {featureImageList.length > 1 ? (
            <>
              <Button variant="outline" size="icon" onClick={() => setCurrentSlide((prevSlide) => (prevSlide - 1 + featureImageList.length) % featureImageList.length)} className="absolute top-1/2 left-4 -translate-y-1/2 bg-white/80" aria-label="Previous banner">
                <ChevronLeftIcon className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="icon" onClick={() => setCurrentSlide((prevSlide) => (prevSlide + 1) % featureImageList.length)} className="absolute top-1/2 right-4 -translate-y-1/2 bg-white/80" aria-label="Next banner">
                <ChevronRightIcon className="w-4 h-4" />
              </Button>
            </>
          ) : null}
        </div>
      ) : (
        <section className="flex min-h-[360px] items-center justify-center bg-gradient-to-r from-slate-950 via-slate-800 to-slate-700 px-6 py-16 text-center text-white">
          <div className="max-w-2xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-slate-300">New season · New style</p>
            <h1 className="mb-5 text-4xl font-extrabold tracking-tight sm:text-6xl">Discover Your Style</h1>
            <p className="mb-8 text-base text-slate-200 sm:text-lg">Explore everyday essentials and find something you love.</p>
            <Button size="lg" onClick={() => navigate("/shop/listing")} className="bg-white text-slate-900 hover:bg-slate-100">Explore Products</Button>
          </div>
        </section>
      )}
      <div className="border-b bg-amber-50 px-4 py-3 text-center text-xs text-amber-950">
        Some product links may be affiliate links. We may earn a commission from qualifying purchases at no extra cost to you. Prices and availability are set by the merchant.
      </div>
      <section className="border-b bg-white px-4 py-12">
        <div className="container mx-auto">
          <div className="mb-7 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">Shop our partner platforms</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-950">Explore trusted stores</h2>
            <p className="mt-2 text-sm text-slate-600">Continue to our partner merchants through tracked affiliate links.</p>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {affiliateMerchants.map((merchant) => (
              <a
                key={merchant.slug}
                href={`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/shop/merchants/${merchant.slug}/out`}
                target="_blank"
                rel="sponsored nofollow noopener noreferrer"
                className="rounded-xl border border-slate-200 bg-slate-50 p-5 transition hover:-translate-y-0.5 hover:border-slate-400 hover:shadow-md"
              >
                <h3 className="text-lg font-bold text-slate-950">{merchant.name}</h3>
                <p className="mt-2 text-sm text-slate-600">{merchant.categories}</p>
                <span className="mt-4 inline-flex text-sm font-semibold text-blue-700">Explore store ↗</span>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="border-b bg-white px-4 py-8">
        <div className="container mx-auto flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">Build your business</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-950">Launch your own affiliate storefront</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">Create a branded store workspace and prepare to manage your own affiliate product links.</p>
          </div>
          <Button onClick={() => navigate("/shop/store-dashboard")}>Create your store</Button>
        </div>
      </section>
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8">
            Shop by category
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {categoriesWithIcon.map((categoryItem) => (
              <Card
                key={categoryItem.id}
                onClick={() =>
                  handleNavigateToListingPage(categoryItem, "category")
                }
                className="cursor-pointer hover:shadow-lg transition-shadow"
              >
                <CardContent className="flex flex-col items-center justify-center p-6">
                  <categoryItem.icon className="w-12 h-12 mb-4 text-primary" />
                  <span className="font-bold">{categoryItem.label}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8">Shop by Brand</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {brandsWithIcon.map((brandItem) => (
              <Card
                key={brandItem.id}
                onClick={() => handleNavigateToListingPage(brandItem, "brand")}
                className="cursor-pointer hover:shadow-lg transition-shadow"
              >
                <CardContent className="flex flex-col items-center justify-center p-6">
                  <brandItem.icon className="w-12 h-12 mb-4 text-primary" />
                  <span className="font-bold">{brandItem.label}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8">
            Discover Products
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {productList && productList.length > 0
              ? productList.map((productItem) => (
                  <ShoppingProductTile
                    key={productItem._id}
                    handleGetProductDetails={handleGetProductDetails}
                    product={productItem}
                    handleAddtoCart={handleAddtoCart}
                  />
                ))
              : null}
          </div>
        </div>
      </section>
      <ProductDetailsDialog
        open={openDetailsDialog}
        setOpen={setOpenDetailsDialog}
        productDetails={productDetails}
      />
    </div>
  );
}

export default ShoppingHome;
