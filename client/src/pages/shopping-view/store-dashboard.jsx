import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import SaasBilling from "@/components/shopping-view/saas-billing";
import StoreAnalytics from "@/components/shopping-view/store-analytics";

const API_BASE_URL = import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL || "http://localhost:5000/api");
const api = axios.create({ baseURL: API_BASE_URL, withCredentials: true });
const emptyProduct = {
  title: "", description: "", category: "electronics", brand: "", image: "",
  price: "", merchantName: "EarnKaro", affiliateUrl: "", affiliateNetwork: "EarnKaro",
};

export default function StoreDashboard() {
  const [stores, setStores] = useState([]);
  const [activeStoreId, setActiveStoreId] = useState("");
  const [products, setProducts] = useState([]);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [brandingName, setBrandingName] = useState("");
  const [brandingDescription, setBrandingDescription] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#111827");
  const [accentColor, setAccentColor] = useState("#2563eb");
  const [brandingBusy, setBrandingBusy] = useState(false);
  const [logoBusy, setLogoBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creatingStore, setCreatingStore] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const activeStore = useMemo(() => stores.find((store) => store._id === activeStoreId) || null, [stores, activeStoreId]);
  const storeLimit = stores[0]?.accountStoreLimit || 1;
  const canCreateStore = stores.length < storeLimit;

  const loadProducts = useCallback(async (storeId) => {
    if (!storeId) { setProducts([]); return; }
    const response = await api.get("/saas/stores/" + storeId + "/products");
    setProducts(response.data.data || []);
  }, []);

  const loadStores = useCallback(async (preferredStoreId = "") => {
    try {
      const response = await api.get("/saas/stores/mine");
      const ownedStores = response.data.data || [];
      setStores(ownedStores);
      const nextStoreId = ownedStores.some((store) => store._id === preferredStoreId)
        ? preferredStoreId
        : ownedStores.some((store) => store._id === activeStoreId) ? activeStoreId : ownedStores[0]?._id || "";
      setActiveStoreId(nextStoreId);
      await loadProducts(nextStoreId);
    } catch (requestError) {
      setError(requestError.response?.status === 401 ? "Your session could not be verified. Please sign in again, then reopen your store workspace." : requestError.response?.data?.message || "Unable to load your store workspace.");
    } finally {
      setLoading(false);
    }
  }, [activeStoreId, loadProducts]);

  useEffect(() => { loadStores(); }, [loadStores]);

  useEffect(() => {
    if (!activeStore) return;
    setBrandingName(activeStore.name || "");
    setBrandingDescription(activeStore.description || "");
    setPrimaryColor(activeStore.theme?.primaryColor || "#111827");
    setAccentColor(activeStore.theme?.accentColor || "#2563eb");
  }, [activeStore]);

  const handleSelectStore = async (storeId) => {
    setActiveStoreId(storeId);
    setError("");
    try { await loadProducts(storeId); }
    catch (requestError) { setError(requestError.response?.data?.message || "Unable to load products for this store."); }
  };

  const handleCreateStore = async (event) => {
    event.preventDefault();
    setCreatingStore(true); setError(""); setMessage("");
    try {
      const result = await api.post("/saas/stores", { name: storeName, description: storeDescription });
      setStoreName(""); setStoreDescription("");
      await loadStores(result.data.data.store._id);
      setMessage("Your new storefront has been created.");
    } catch (requestError) {
      setError(requestError.response?.status === 401 ? "Your session has expired. Sign in again to create a storefront." : requestError.response?.data?.message || "Unable to create another store.");
    } finally { setCreatingStore(false); }
  };

  const handleSaveBranding = async (event) => {
    event.preventDefault();
    if (!activeStoreId) return;
    setBrandingBusy(true); setError(""); setMessage("");
    try {
      await api.put("/saas/stores/" + activeStoreId + "/branding", { name: brandingName, description: brandingDescription, primaryColor, accentColor });
      await loadStores(activeStoreId);
      setMessage("Store branding saved successfully.");
    } catch (requestError) { setError(requestError.response?.data?.message || "Unable to save store branding."); }
    finally { setBrandingBusy(false); }
  };

  const handleLogoUpload = async (event) => {
    const file = event.target.files?.[0]; event.target.value = "";
    if (!file || !activeStoreId) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) { setError("Choose a JPEG, PNG or WebP logo no larger than 5 MB."); return; }
    setLogoBusy(true); setError(""); setMessage("");
    try {
      const form = new FormData(); form.append("store_logo", file);
      await api.post("/saas/stores/" + activeStoreId + "/logo", form);
      await loadStores(activeStoreId); setMessage("Store logo uploaded successfully.");
    } catch (requestError) { setError(requestError.response?.data?.message || "Unable to upload store logo."); }
    finally { setLogoBusy(false); }
  };
  const handleAddProduct = async (event) => {
    event.preventDefault();
    if (!activeStoreId) return;
    setSaving(true); setError(""); setMessage("");
    try {
      await api.post("/saas/stores/" + activeStoreId + "/products", { ...productForm, price: Number(productForm.price) });
      await loadProducts(activeStoreId);
      await loadStores(activeStoreId);
      setProductForm(emptyProduct);
      setMessage("Product added to " + (activeStore?.name || "your storefront") + ".");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to add this product.");
    } finally { setSaving(false); }
  };

  const handleDeleteProduct = async (productId) => {
    if (!activeStoreId || !window.confirm("Remove this product from the selected storefront?")) return;
    setError("");
    try {
      await api.delete("/saas/stores/" + activeStoreId + "/products/" + productId);
      setProducts((current) => current.filter((product) => product._id !== productId));
      setMessage("Product removed from your storefront.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to remove this product.");
    }
  };

  const updateProductField = (field, value) => setProductForm((current) => ({ ...current, [field]: value }));

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <header>
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-700">Affiliate SaaS</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">Your store workspace</h1>
          <p className="mt-2 max-w-2xl text-slate-600">Manage multiple storefronts, products and authorised affiliate links from one workspace.</p>
        </header>

        {message && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {loading ? <p className="text-slate-600">Loading your workspace...</p> : (
          <>
            <Card>
              <CardHeader><CardTitle>Store portfolio</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><p className="font-semibold">{stores.length} of {storeLimit} storefronts used</p><p className="text-sm text-slate-500">Your account's store capacity is based on its highest active subscription.</p></div>
                  {stores.length > 0 && <div className="min-w-56"><label htmlFor="active-store" className="mb-1 block text-sm font-medium">Manage storefront</label><select id="active-store" className="h-10 w-full rounded-md border bg-white px-3 text-sm" value={activeStoreId} onChange={(event) => handleSelectStore(event.target.value)}>{stores.map((store) => <option key={store._id} value={store._id}>{store.name}</option>)}</select></div>}
                </div>
                {activeStore && <div className="rounded-lg border bg-white p-3 text-sm text-slate-600">
                  <p><strong>{activeStore.name}</strong> · {activeStore.slug}</p>
                  <p>Plan: {(activeStore.subscription?.planCode || "free").toUpperCase()} · {activeStore.subscription?.status || "active"}</p>
                  <p>Products: {activeStore.usage?.products || 0} / {activeStore.usage?.productLimit || 20}</p>
                  <p><a className="font-medium text-blue-700 underline" href={"/store/" + activeStore.slug} target="_blank" rel="noreferrer">Open public storefront</a></p>
                </div>}
                {activeStore && <Card>
                  <CardHeader><CardTitle>Brand and customise {activeStore.name}</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-center gap-4">
                      {activeStore.logo ? <img src={activeStore.logo} alt={activeStore.name + " logo"} className="h-20 w-20 rounded-lg border bg-white object-contain p-2" /> : <div className="flex h-20 w-20 items-center justify-center rounded-lg border bg-slate-100 text-xs text-slate-500">No logo</div>}
                      <div className="space-y-2"><label htmlFor="store-logo" className="block text-sm font-medium">Store logo (JPEG, PNG or WebP · max 5 MB)</label><Input id="store-logo" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleLogoUpload} disabled={logoBusy} /><p className="text-xs text-slate-500">{logoBusy ? "Uploading logo..." : "Logo is stored securely in Cloudinary."}</p></div>
                    </div>
                    <form onSubmit={handleSaveBranding} className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-1"><label htmlFor="branding-name" className="text-sm font-medium">Store name</label><Input id="branding-name" value={brandingName} onChange={(e) => setBrandingName(e.target.value)} minLength={3} maxLength={80} required /></div>
                      <div className="space-y-1 md:col-span-2"><label htmlFor="branding-description" className="text-sm font-medium">Store description</label><Textarea id="branding-description" rows={3} value={brandingDescription} onChange={(e) => setBrandingDescription(e.target.value)} maxLength={500} /></div>
                      <div className="space-y-1"><label htmlFor="primary-colour" className="text-sm font-medium">Primary colour</label><div className="flex items-center gap-3"><Input id="primary-colour" type="color" className="h-10 w-16 p-1" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} /><span className="text-sm text-slate-500">{primaryColor.toUpperCase()}</span></div></div>
                      <div className="space-y-1"><label htmlFor="accent-colour" className="text-sm font-medium">Accent colour</label><div className="flex items-center gap-3"><Input id="accent-colour" type="color" className="h-10 w-16 p-1" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} /><span className="text-sm text-slate-500">{accentColor.toUpperCase()}</span></div></div>
                      <div className="md:col-span-2"><Button type="submit" disabled={brandingBusy}>{brandingBusy ? "Saving branding..." : "Save storefront branding"}</Button></div>
                    </form>
                    <div className="rounded-lg border p-3"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Live colour preview</p><div className="flex items-center justify-between rounded-lg p-4 text-white" style={{ backgroundColor: primaryColor }}><span className="font-semibold">{brandingName || "Your store"}</span><span className="rounded-md px-3 py-2 text-sm font-semibold text-white" style={{ backgroundColor: accentColor }}>Shop now</span></div></div>
                  </CardContent>
                </Card>}
                {canCreateStore ? <form onSubmit={handleCreateStore} className="grid gap-3 border-t pt-4 md:grid-cols-2">
                  <div className="space-y-1"><label className="text-sm font-medium" htmlFor="new-store-name">New store name</label><Input id="new-store-name" value={storeName} onChange={(event) => setStoreName(event.target.value)} minLength={3} maxLength={80} required placeholder="e.g. Urban Fashion Hub" /></div>
                  <div className="space-y-1"><label className="text-sm font-medium" htmlFor="new-store-description">Description (optional)</label><Input id="new-store-description" value={storeDescription} onChange={(event) => setStoreDescription(event.target.value)} maxLength={500} placeholder="Describe this storefront" /></div>
                  <div className="md:col-span-2"><Button type="submit" disabled={creatingStore}>{creatingStore ? "Creating store..." : "Create another storefront"}</Button></div>
                </form> : <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">You have reached your {storeLimit}-store account limit. Upgrade an existing store to an eligible plan to unlock more storefronts.</p>}
                {stores.length === 0 && <p className="text-sm text-slate-500">Create your first storefront to get started.</p>}
              </CardContent>
            </Card>

            {stores.length > 0 && <>
              <StoreAnalytics storeId={activeStoreId} />
              <SaasBilling stores={stores} />
              <Card>
                <CardHeader><CardTitle>Add an affiliate product to {activeStore?.name}</CardTitle></CardHeader>
                <CardContent>
                  <form onSubmit={handleAddProduct} className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2"><label className="text-sm font-medium" htmlFor="product-title">Product title *</label><Input id="product-title" value={productForm.title} onChange={(e) => updateProductField("title", e.target.value)} maxLength={160} required /></div>
                    <div className="space-y-2"><label className="text-sm font-medium" htmlFor="product-category">Category *</label><select id="product-category" className="h-10 w-full rounded-md border bg-white px-3 text-sm" value={productForm.category} onChange={(e) => updateProductField("category", e.target.value)}>{["men","women","kids","accessories","footwear","electronics","home-kitchen","beauty","sports"].map((category) => <option key={category} value={category}>{category.replace("-", " ")}</option>)}</select></div>
                    <div className="space-y-2"><label className="text-sm font-medium" htmlFor="product-brand">Brand</label><Input id="product-brand" value={productForm.brand} onChange={(e) => updateProductField("brand", e.target.value)} maxLength={80} /></div>
                    <div className="space-y-2"><label className="text-sm font-medium" htmlFor="product-price">Displayed price (INR) *</label><Input id="product-price" type="number" min="0" step="0.01" value={productForm.price} onChange={(e) => updateProductField("price", e.target.value)} required /></div>
                    <div className="space-y-2"><label className="text-sm font-medium" htmlFor="product-merchant">Merchant *</label><Input id="product-merchant" value={productForm.merchantName} onChange={(e) => updateProductField("merchantName", e.target.value)} maxLength={80} required /></div>
                    <div className="space-y-2"><label className="text-sm font-medium" htmlFor="product-network">Affiliate network</label><Input id="product-network" value={productForm.affiliateNetwork} onChange={(e) => updateProductField("affiliateNetwork", e.target.value)} maxLength={80} /></div>
                    <div className="space-y-2 md:col-span-2"><label className="text-sm font-medium" htmlFor="product-url">Approved affiliate URL (HTTPS) *</label><Input id="product-url" type="url" placeholder="Paste your generated EarnKaro / merchant affiliate link" value={productForm.affiliateUrl} onChange={(e) => updateProductField("affiliateUrl", e.target.value)} required /></div>
                    <div className="space-y-2 md:col-span-2"><label className="text-sm font-medium" htmlFor="product-image">Product image URL (HTTPS, optional)</label><Input id="product-image" type="url" value={productForm.image} onChange={(e) => updateProductField("image", e.target.value)} /></div>
                    <div className="space-y-2 md:col-span-2"><label className="text-sm font-medium" htmlFor="product-description">Description</label><Textarea id="product-description" rows={3} value={productForm.description} onChange={(e) => updateProductField("description", e.target.value)} maxLength={3000} /></div>
                    <div className="md:col-span-2"><Button type="submit" disabled={saving || products.length >= (activeStore?.usage?.productLimit ?? 20)}>{saving ? "Adding product..." : products.length >= (activeStore?.usage?.productLimit ?? 20) ? "Product limit reached" : "Add product to selected store"}</Button></div>
                  </form>
                </CardContent>
              </Card>

              <section className="space-y-4">
                <div className="flex items-center justify-between"><h2 className="text-xl font-bold">{activeStore?.name} products</h2><span className="text-sm text-slate-500">{products.length} products</span></div>
                {products.length === 0 ? <Card><CardContent className="py-8 text-sm text-slate-500">No products in this storefront yet.</CardContent></Card> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <Card key={product._id} className="overflow-hidden">{product.image && <img src={product.image} alt={product.title} className="h-44 w-full object-cover" loading="lazy" />}<CardContent className="space-y-2 p-4"><h3 className="font-semibold">{product.title}</h3><p className="text-sm text-slate-500">{product.category} · {product.brand || "Unbranded"}</p><p className="font-bold">₹{Number(product.price).toLocaleString("en-IN")}</p><p className="text-xs text-slate-500">Merchant: {product.merchantName} · Clicks: {product.clicks}</p><Button type="button" variant="destructive" size="sm" onClick={() => handleDeleteProduct(product._id)}>Remove product</Button></CardContent></Card>)}</div>}
              </section>
            </>}
          </>
        )}
      </div>
    </main>
  );
}
