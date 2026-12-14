import { HousePlug, LogOut, Menu, Search, ShoppingCart, Store, UserRound } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Sheet, SheetContent, SheetTrigger } from "../ui/sheet";
import { Button } from "../ui/button";
import { useDispatch, useSelector } from "react-redux";
import { shoppingViewHeaderMenuItems } from "@/config";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { logoutUser } from "@/store/auth-slice";
import UserCartWrapper from "./cart-wrapper";
import { useEffect, useState } from "react";
import { fetchCartItems } from "@/store/shop/cart-slice";

function MenuItems({ onNavigate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [, setSearchParams] = useSearchParams();

  function handleNavigate(item) {
    sessionStorage.removeItem("filters");
    const currentFilter = !["home", "products", "search"].includes(item.id)
      ? { category: [item.id] }
      : {};
    sessionStorage.setItem("filters", JSON.stringify(currentFilter));
    if (location.pathname.includes("/listing") && item.id !== "home" && item.id !== "products" && item.id !== "search") {
      setSearchParams(new URLSearchParams({ category: item.id }));
    } else {
      navigate(item.path);
    }
    onNavigate?.();
  }

  return (
    <nav aria-label="Main navigation" className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-1">
      {shoppingViewHeaderMenuItems.map((item) => {
        const active = item.id === "home"
          ? location.pathname === "/shop/home"
          : item.id === "search"
            ? location.pathname === "/shop/search"
            : item.id === "products"
              ? location.pathname === "/shop/listing" && !location.search
              : location.pathname === "/shop/listing" && new URLSearchParams(location.search).get("category") === item.id;
        return (
          <button key={item.id} type="button" onClick={() => handleNavigate(item)}
            className={`rounded-full px-3 py-2 text-sm font-medium transition-colors hover:bg-slate-100 hover:text-slate-950 ${active ? "bg-slate-100 text-slate-950" : "text-slate-600"}`}>
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

function HeaderRightContent({ onNavigate }) {
  const { user } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.shopCart);
  const [openCartSheet, setOpenCartSheet] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  function handleLogout() {
    dispatch(logoutUser()).then(() => navigate("/auth/login"));
    onNavigate?.();
  }

  useEffect(() => {
    if (user?.id) dispatch(fetchCartItems(user.id));
  }, [dispatch, user?.id]);

  return (
    <div className="flex items-center gap-3">
      <Sheet open={openCartSheet} onOpenChange={setOpenCartSheet}>
        <Button onClick={() => setOpenCartSheet(true)} variant="outline" size="icon" className="relative h-10 w-10 rounded-xl border-slate-200" aria-label="Open shopping cart">
          <ShoppingCart className="h-5 w-5" />
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-950 px-1 text-[10px] font-bold text-white">{cartItems?.items?.length || 0}</span>
        </Button>
        <UserCartWrapper setOpenCartSheet={setOpenCartSheet} cartItems={cartItems?.items?.length ? cartItems.items : []} />
      </Sheet>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-10 gap-2 rounded-full pl-1 pr-2">
            <Avatar className="h-9 w-9 bg-slate-950"><AvatarFallback className="bg-slate-950 font-bold text-white">{user?.userName?.[0]?.toUpperCase() || "U"}</AvatarFallback></Avatar>
            <span className="hidden max-w-28 truncate text-sm font-medium sm:inline">{user?.userName || "My account"}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="truncate">Signed in as {user?.userName || user?.email || "Customer"}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => { navigate("/shop/account"); onNavigate?.(); }}><UserRound className="mr-2 h-4 w-4" />My account & orders</DropdownMenuItem>
          <DropdownMenuItem onClick={() => { navigate("/shop/store-dashboard"); onNavigate?.(); }}><Store className="mr-2 h-4 w-4" />Affiliate store workspace</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout}><LogOut className="mr-2 h-4 w-4" />Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function ShoppingHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-[1600px] items-center justify-between gap-4 px-4 md:px-6">
        <Link to="/shop/home" className="flex shrink-0 items-center gap-2.5" aria-label="SHOP IT home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white"><HousePlug className="h-5 w-5" /></span>
          <span className="text-lg font-black tracking-tight text-slate-950">SHOP <span className="text-blue-700">IT</span></span>
        </Link>
        <div className="hidden min-w-0 flex-1 justify-center xl:flex"><MenuItems /></div>
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => window.location.assign("/shop/search")} aria-label="Search products"><Search className="h-5 w-5" /></Button>
          <HeaderRightContent />
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <HeaderRightContent />
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild><Button variant="outline" size="icon" className="rounded-xl" aria-label="Open navigation"><Menu className="h-5 w-5" /></Button></SheetTrigger>
            <SheetContent side="right" className="w-[ min(88vw,360px)] overflow-y-auto">
              <div className="mb-5"><p className="text-lg font-black">SHOP <span className="text-blue-700">IT</span></p><p className="text-xs text-slate-500">Find something you love.</p></div>
              <MenuItems onNavigate={() => setMobileOpen(false)} />
              <Button variant="outline" className="mt-4 w-full justify-start" onClick={() => { window.location.assign("/shop/search"); setMobileOpen(false); }}><Search className="mr-2 h-4 w-4" />Search products</Button>
            </SheetContent>
          </Sheet>
        </div>
        <div className="hidden shrink-0 lg:block xl:hidden"><HeaderRightContent /></div>
      </div>
    </header>
  );
}

export default ShoppingHeader;
