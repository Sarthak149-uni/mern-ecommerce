import { BadgeCheck, ChartNoAxesCombined, CreditCard, LayoutDashboard, ShoppingBasket } from "lucide-react";
import { Fragment } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../ui/sheet";

const adminSidebarMenuItems = [
  { id: "dashboard", label: "Overview", path: "/admin/dashboard", icon: LayoutDashboard },
  { id: "products", label: "Products", path: "/admin/products", icon: ShoppingBasket },
  { id: "orders", label: "Orders", path: "/admin/orders", icon: BadgeCheck },
  { id: "saas-payments", label: "SaaS Payments", path: "/admin/saas-payments", icon: CreditCard },
];

function MenuItems({ setOpen }) {
  return <nav className="mt-8 flex flex-col gap-2">
    <p className="admin-sidebar-label">WORKSPACE</p>
    {adminSidebarMenuItems.map((item) => {
      const Icon = item.icon;
      return <NavLink key={item.id} to={item.path} onClick={() => setOpen?.(false)} className={({ isActive }) => `admin-nav-item ${isActive ? "active" : ""}`}>
        <Icon size={18}/><span>{item.label}</span>{item.id === "dashboard" && <span className="admin-nav-pulse"/>}
      </NavLink>;
    })}
  </nav>;
}

function AdminSideBar({ open, setOpen }) {
  const navigate = useNavigate();
  return <Fragment>
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="left" className="w-72 border-white/10 bg-[#0b1020] text-white">
        <div className="flex h-full flex-col">
          <SheetHeader className="border-b border-white/10 pb-5">
            <SheetTitle className="flex items-center gap-3 text-white"><span className="admin-brand-mark"><ChartNoAxesCombined size={22}/></span><span className="text-left"><b className="block text-lg">SHOP IT</b><small className="text-[10px] font-medium tracking-[.25em] text-white/40">AFFILIATE MARKETPLACE</small></span></SheetTitle>
          </SheetHeader>
          <MenuItems setOpen={setOpen}/>
          <div className="mt-auto rounded-2xl border border-white/10 bg-white/[.04] p-4"><p className="text-xs font-semibold text-white/75">ADMIN CONSOLE</p><p className="mt-1 text-xs leading-5 text-white/40">Manage your marketplace operations in one place.</p></div>
        </div>
      </SheetContent>
    </Sheet>
    <aside className="admin-sidebar hidden w-[250px] shrink-0 flex-col p-5 lg:flex">
      <button type="button" onClick={() => navigate("/admin/dashboard")} className="flex items-center gap-3 text-left">
        <span className="admin-brand-mark"><ChartNoAxesCombined size={22}/></span><span><b className="block text-lg tracking-wide text-white">SHOP IT</b><small className="text-[9px] font-semibold tracking-[.25em] text-white/35">AFFILIATE MARKETPLACE</small></span>
      </button>
      <MenuItems/>
      <div className="mt-auto rounded-2xl border border-white/10 bg-white/[.04] p-4"><div className="mb-2 flex items-center gap-2 text-xs font-semibold text-white/70"><span className="admin-live-dot"/> ALL SYSTEMS READY</div><p className="text-xs leading-5 text-white/40">Your command centre is connected to the marketplace.</p></div>
    </aside>
  </Fragment>;
}
export default AdminSideBar;