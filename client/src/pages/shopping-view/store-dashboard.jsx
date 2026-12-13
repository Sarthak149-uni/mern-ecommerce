import { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import SaasBilling from "@/components/shopping-view/saas-billing";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const api = axios.create({ baseURL: API_BASE_URL, withCredentials: true });
const emptyProduct = {
  title: "", description: "", category: "electronics", brand: "", image: "",
  price: "", merchantName: "EarnKaro", affiliateUrl: "", affiliateNetwork: "EarnKaro",
};

export default function StoreDashboard() {
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadProducts = async (storeId) => {
    const response = await api.get(`/saas/stores/${storeId}/products`);
    setProducts(response.data.data || []);
  };

  const loadStores = async () => {
    try {
      const response = await api.get("/saas/stores/mine");
      const ownedStores = response.data.data || [];
      setStores(ownedStores);
      if (ownedStores[0]?._id) await loadProducts(ownedStores[0]._id);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load your store workspace.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadStores(); }, []);

  const handleAddProduct = async (event) => {
    event.preventDefault();
    if (!stores[0]?._id) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await api.post(`/saas/stores/${stores[0]._id}/products`, {
        ...productForm,
        price: Number(productForm.price),
      });
      await loadProducts(stores[0]._id);
      setProductForm(emptyProduct);
      setMessage("Product added to your storefront.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to add this product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!stores[0]?._id || !window.confirm("Remove this product from your storefront?")) return;
    setError("");
    try {
      await api.delete(`/saas/stores/${stores[0]._id}/products/${productId}`);
      setProducts((current) => current.filter((product) => product._id !== productId));
      setMessage("Product removed from your storefront.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to remove this product.");
    }
  };

  const updateProductField = (field, value) => {
    setProductForm((current) => ({ ...current, [field]: value }));
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <header>
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-700">Affiliate SaaS</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">Your store workspace</h1>
          <p className="mt-2 max-w-2xl text-slate-600">Manage products and authorised affiliate links for your own storefront.</p>
        </header>

        {message && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {loading ? <p className="text-slate-600">Loading your workspace...</p> : stores.length > 0 ? (
          <>
            {stores.map((store) => (
              <Card key={store._id}>
                <CardHeader><CardTitle>{store.name}</CardTitle></CardHeader>
                <CardContent className="space-y-2 text-sm text-slate-600">
                  <p>{store.description || "Your affiliate storefront"}</p>
                  <p><strong>Store slug:</strong> {store.slug}</p>
                  <p><strong>Public storefront:</strong> <a className="font-medium text-blue-700 underline" href={`/store/${store.slug}`} target="_blank" rel="noreferrer">Open your store</a></p>
                  <p><strong>Mode:</strong> {store.affiliateMode}</p>
                  <p><strong>Plan:</strong> {store.subscription?.planCode || "free"}</p>
                  <p><strong>Product capacity:</strong> {store.usage?.products ?? products.length} / {store.usage?.productLimit ?? 20}</p>
                  <p><strong>Remaining slots:</strong> {store.usage?.remainingProducts ?? Math.max(0, 20 - products.length)}</p>
                  <ul className="list-disc pl-5">{(store.plan?.features || []).map((feature) => <li key={feature}>{feature}</li>)}</ul>
                  <p><strong>Status:</strong> {store.status}</p>
                  <p className="rounded-md bg-amber-50 p-3 text-amber-900">Use your own authorised affiliate URLs. EarnKaro link generation and automatic catalogue sync are not connected yet.</p>
                </CardContent>
              </Card>
            ))}

            <SaasBilling stores={stores} />

            <Card>
              <CardHeader><CardTitle>Add an affiliate product</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={handleAddProduct} className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2"><label className="text-sm font-medium" htmlFor="product-title">Product title *</label><Input id="product-title" value={productForm.title} onChange={(e) => updateProductField("title", e.target.value)} maxLength={160} required /></div>
                  <div className="space-y-2"><label className="text-sm font-medium" htmlFor="product-category">Category *</label>
                    <select id="product-category" className="h-10 w-full rounded-md border bg-white px-3 text-sm" value={productForm.category} onChange={(e) => updateProductField("category", e.target.value)}>
                      {["men","women","kids","accessories","footwear","electronics","home-kitchen","beauty","sports"].map((category) => <option key={category} value={category}>{category.replace("-", " ")}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2"><label className="text-sm font-medium" htmlFor="product-brand">Brand</label><Input id="product-brand" value={productForm.brand} onChange={(e) => updateProductField("brand", e.target.value)} maxLength={80} /></div>
                  <div className="space-y-2"><label className="text-sm font-medium" htmlFor="product-price">Displayed price (INR) *</label><Input id="product-price" type="number" min="0" step="0.01" value={productForm.price} onChange={(e) => updateProductField("price", e.target.value)} required /></div>
                  <div className="space-y-2"><label className="text-sm font-medium" htmlFor="product-merchant">Merchant *</label><Input id="product-merchant" value={productForm.merchantName} onChange={(e) => updateProductField("merchantName", e.target.value)} maxLength={80} required /></div>
                  <div className="space-y-2"><label className="text-sm font-medium" htmlFor="product-network">Affiliate network</label><Input id="product-network" value={productForm.affiliateNetwork} onChange={(e) => updateProductField("affiliateNetwork", e.target.value)} maxLength={80} /></div>
                  <div className="space-y-2 md:col-span-2"><label className="text-sm font-medium" htmlFor="product-url">Approved affiliate URL (HTTPS) *</label><Input id="product-url" type="url" placeholder="Paste your generated EarnKaro / merchant affiliate link" value={productForm.affiliateUrl} onChange={(e) => updateProductField("affiliateUrl", e.target.value)} required /></div>
                  <div className="space-y-2 md:col-span-2"><label className="text-sm font-medium" htmlFor="product-image">Product image URL (HTTPS, optional)</label><Input id="product-image" type="url" value={productForm.image} onChange={(e) => updateProductField("image", e.target.value)} /></div>
                  <div className="space-y-2 md:col-span-2"><label className="text-sm font-medium" htmlFor="product-description">Description</label><Textarea id="product-description" rows={3} value={productForm.description} onChange={(e) => updateProductField("description", e.target.value)} maxLength={3000} /></div>
                  <div className="md:col-span-2"><Button type="submit" disabled={saving || products.length >= (stores[0]?.usage?.productLimit ?? 20)}>{saving ? "Adding product..." : products.length >= (stores[0]?.usage?.productLimit ?? 20) ? "Product limit reached" : "Add product to my store"}</Button></div>
                </form>
              </CardContent>
            </Card>

            <section className="space-y-4">
              <div className="flex items-center justify-between"><h2 className="text-xl font-bold">Your products</h2><span className="text-sm text-slate-500">{products.length} products</span></div>
              {products.length === 0 ? <Card><CardContent className="py-8 text-sm text-slate-500">No products yet. Add your first authorised affiliate product above.</CardContent></Card> : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {products.map((product) => (
                    <Card key={product._id} className="overflow-hidden">
                      {product.image && <img src={product.image} alt={product.title} className="h-44 w-full object-cover" loading="lazy" />}
                      <CardContent className="space-y-2 p-4">
                        <h3 className="font-semibold">{product.title}</h3>
                        <p className="text-sm text-slate-500">{product.category} · {product.brand || "Unbranded"}</p>
                        <p className="font-bold">₹{Number(product.price).toLocaleString("en-IN")}</p>
                        <p className="text-xs text-slate-500">Merchant: {product.merchantName} · Clicks: {product.clicks}</p>
                        <Button type="button" variant="destructive" size="sm" onClick={() => handleDeleteProduct(product._id)}>Remove product</Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          <Card><CardHeader><CardTitle>Create your first affiliate store</CardTitle></CardHeader><CardContent><p className="text-sm text-slate-600">No store is linked to this account yet. Return to the storefront homepage and create one.</p></CardContent></Card>
        )}
      </div>
    </main>
  );
}
