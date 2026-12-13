import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ArrowUpRight, Boxes, CircleDollarSign, Clock3, ImagePlus, PackageCheck, RefreshCw, ShoppingBag, Sparkles, TrendingUp, Users } from "lucide-react";
import ProductImageUpload from "@/components/admin-view/image-upload";
import { Button } from "@/components/ui/button";
import { addFeatureImage, getFeatureImages } from "@/store/common-slice";
import { fetchAllProducts } from "@/store/admin/products-slice";
import { getAllOrdersForAdmin } from "@/store/admin/order-slice";

const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value) || 0);

function MetricCard({ icon: Icon, label, value, note, tone = "violet", delay = 0 }) {
  return <article className={`admin-metric admin-tone-${tone}`} style={{ "--card-delay": `${delay}ms` }}>
    <div className="flex items-start justify-between gap-4">
      <div><p className="text-sm font-medium text-white/65">{label}</p><p className="mt-3 text-3xl font-semibold tracking-tight text-white">{value}</p><p className="mt-2 text-xs text-white/55">{note}</p></div>
      <span className="admin-metric-icon"><Icon size={21}/></span>
    </div>
    <div className="admin-metric-glow"/>
  </article>;
}

function AdminDashboard() {
  const [imageFile, setImageFile] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [imageLoadingState, setImageLoadingState] = useState(false);
  const [showFeatureTools, setShowFeatureTools] = useState(false);
  const dispatch = useDispatch();
  const { featureImageList = [] } = useSelector((state) => state.commonFeature);
  const { productList = [], isLoading: productsLoading } = useSelector((state) => state.adminProducts);
  const { orderList = [], isLoading: ordersLoading } = useSelector((state) => state.adminOrder);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchAllProducts());
    dispatch(getAllOrdersForAdmin());
    dispatch(getFeatureImages());
  }, [dispatch]);

  const orderValue = useMemo(() => orderList.reduce((sum, order) => sum + (Number(order.totalAmount) || 0), 0), [orderList]);
  const recentOrders = useMemo(() => [...orderList].sort((a,b) => new Date(b.orderDate || b.createdAt) - new Date(a.orderDate || a.createdAt)).slice(0,5), [orderList]);
  const pendingOrders = orderList.filter((order) => !["confirmed", "delivered", "rejected"].includes(String(order.orderStatus || "").toLowerCase())).length;

  function handleUploadFeatureImage() {
    if (!uploadedImageUrl) return;
    dispatch(addFeatureImage(uploadedImageUrl)).then((data) => {
      if (data?.payload?.success) {
        dispatch(getFeatureImages());
        setImageFile(null);
        setUploadedImageUrl("");
        setShowFeatureTools(false);
      }
    });
  }

  const busy = productsLoading || ordersLoading;

  return <div className="admin-dashboard space-y-7">
    <section className="admin-hero">
      <div className="admin-hero-orb admin-orb-one"/><div className="admin-hero-orb admin-orb-two"/>
      <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <div className="admin-eyebrow"><Sparkles size={14}/> CONTROL CENTRE <span className="admin-live-dot"/> LIVE WORKSPACE</div>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Good to see you, {user?.userName || "Admin"}.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/65 sm:text-base">Your marketplace at a glance. Monitor products, orders and storefront activity from one command centre.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/admin/products" className="admin-primary-action"><Boxes size={17}/> Manage catalogue <ArrowUpRight size={16}/></Link>
          <Link to="/admin/orders" className="admin-secondary-action"><ShoppingBag size={17}/> View orders</Link>
        </div>
      </div>
      <div className="admin-hero-bottom"><span><span className="admin-live-dot"/> Systems overview</span><span>{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span></div>
    </section>

    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard icon={Boxes} label="Catalogue products" value={busy ? "…" : productList.length.toLocaleString("en-IN")} note="Products currently in your catalogue" tone="violet" delay={0}/>
      <MetricCard icon={ShoppingBag} label="Total orders" value={busy ? "…" : orderList.length.toLocaleString("en-IN")} note="All orders recorded by the store" tone="blue" delay={80}/>
      <MetricCard icon={Clock3} label="Needs attention" value={busy ? "…" : pendingOrders.toLocaleString("en-IN")} note="Orders not yet completed or rejected" tone="amber" delay={160}/>
      <MetricCard icon={CircleDollarSign} label="Order value" value={busy ? "…" : money(orderValue)} note="Sum of recorded order totals, not profit" tone="green" delay={240}/>
    </section>

    <section className="grid gap-5 xl:grid-cols-[1.35fr_.85fr]">
      <div className="admin-glass-panel p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="admin-section-kicker">LATEST ACTIVITY</p><h2 className="mt-1 text-xl font-semibold text-white">Recent orders</h2></div>
          <Link to="/admin/orders" className="admin-text-link">All orders <ArrowUpRight size={15}/></Link>
        </div>
        {recentOrders.length ? <div className="mt-5 space-y-2">{recentOrders.map((order) => <div key={order._id} className="admin-order-row">
          <div className="admin-order-avatar"><PackageCheck size={17}/></div>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-white">Order #{String(order._id).slice(-7).toUpperCase()}</p><p className="mt-1 text-xs text-white/45">{order.orderDate ? new Date(order.orderDate).toLocaleDateString("en-IN") : "Date unavailable"}</p></div>
          <div className="text-right"><p className="text-sm font-semibold text-white">{money(order.totalAmount)}</p><span className={`admin-status admin-status-${String(order.orderStatus || "pending").toLowerCase()}`}>{order.orderStatus || "Pending"}</span></div>
        </div>)}</div> : <div className="admin-empty-state"><ShoppingBag size={25}/><p>No orders to display yet.</p><span>New orders will appear here automatically.</span></div>}
      </div>

      <div className="admin-glass-panel p-5 sm:p-6">
        <p className="admin-section-kicker">QUICK LAUNCH</p><h2 className="mt-1 text-xl font-semibold text-white">Workspace shortcuts</h2>
        <div className="mt-5 grid gap-3">
          <Link to="/admin/products" className="admin-shortcut"><span className="admin-shortcut-icon violet"><Boxes size={19}/></span><span className="flex-1"><b>Product catalogue</b><small>Add, edit and import listings</small></span><ArrowUpRight size={16}/></Link>
          <Link to="/admin/orders" className="admin-shortcut"><span className="admin-shortcut-icon blue"><ShoppingBag size={19}/></span><span className="flex-1"><b>Order management</b><small>Review orders and update status</small></span><ArrowUpRight size={16}/></Link>
          <Link to="/admin/saas-payments" className="admin-shortcut"><span className="admin-shortcut-icon green"><CircleDollarSign size={19}/></span><span className="flex-1"><b>SaaS payments</b><small>Review manual payment requests</small></span><ArrowUpRight size={16}/></Link>
          <button type="button" onClick={() => setShowFeatureTools((value) => !value)} className="admin-shortcut text-left"><span className="admin-shortcut-icon amber"><ImagePlus size={19}/></span><span className="flex-1"><b>Storefront banners</b><small>Manage homepage feature images</small></span><ArrowUpRight size={16}/></button>
        </div>
      </div>
    </section>

    {showFeatureTools && <section className="admin-glass-panel p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3"><div><p className="admin-section-kicker">STOREFRONT CONTENT</p><h2 className="mt-1 text-xl font-semibold text-white">Feature image manager</h2></div><Button variant="outline" onClick={() => setShowFeatureTools(false)}>Close</Button></div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_220px]">
        <div><ProductImageUpload imageFile={imageFile} setImageFile={setImageFile} uploadedImageUrl={uploadedImageUrl} setUploadedImageUrl={setUploadedImageUrl} setImageLoadingState={setImageLoadingState} imageLoadingState={imageLoadingState} isCustomStyling={true}/><Button onClick={handleUploadFeatureImage} disabled={!uploadedImageUrl || imageLoadingState} className="mt-4 w-full">Publish feature image</Button></div>
        <div><p className="mb-3 text-sm text-white/60">{featureImageList.length} published image(s)</p><div className="space-y-3">{featureImageList.map((item) => <img key={item._id || item.image} src={item.image} alt="Storefront feature" className="h-24 w-full rounded-xl border border-white/10 object-cover"/>)}</div></div>
      </div>
    </section>}

    <div className="admin-footnote"><TrendingUp size={15}/> Figures are calculated from the records currently available in your database. Order value is not affiliate commission or net revenue. <button type="button" onClick={() => { dispatch(fetchAllProducts()); dispatch(getAllOrdersForAdmin()); }}><RefreshCw size={13}/> Refresh</button></div>
  </div>;
}

export default AdminDashboard;