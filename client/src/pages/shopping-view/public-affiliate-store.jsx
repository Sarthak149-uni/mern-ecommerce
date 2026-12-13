import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function PublicAffiliateStore() {
  const { slug } = useParams();
  const [storeData, setStoreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    axios.get(`${API_BASE_URL}/saas/stores/public/${encodeURIComponent(slug)}`)
      .then((response) => { if (active) setStoreData(response.data.data); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || "This storefront could not be found."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  if (loading) return <main className="min-h-screen p-10 text-slate-600">Loading storefront...</main>;
  if (error || !storeData) return <main className="min-h-screen p-10"><h1 className="text-2xl font-bold">Store unavailable</h1><p className="mt-2 text-slate-600">{error || "This storefront is not available."}</p></main>;

  const { store, products } = storeData;
  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b bg-white px-5 py-10">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">Independent affiliate store</p>
          <h1 className="mt-2 text-4xl font-bold text-slate-950">{store.name}</h1>
          {store.description && <p className="mt-3 max-w-2xl text-slate-600">{store.description}</p>}
          <p className="mt-4 text-xs text-slate-500">Some links may be affiliate links. The platform or store owner may earn a commission from qualifying purchases at no extra cost to you. Prices and availability are controlled by the merchant.</p>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-5 py-10">
        <div className="mb-6 flex items-center justify-between"><h2 className="text-2xl font-bold">Featured products</h2><span className="text-sm text-slate-500">{products.length} products</span></div>
        {products.length === 0 ? <div className="rounded-xl border bg-white p-10 text-center text-slate-500">This store has not added products yet.</div> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <article key={product._id} className="overflow-hidden rounded-xl border bg-white shadow-sm">
                {product.image ? <img src={product.image} alt={product.title} className="h-56 w-full object-cover" loading="lazy" /> : <div className="flex h-56 items-center justify-center bg-slate-100 text-sm text-slate-400">Product image</div>}
                <div className="space-y-2 p-4">
                  <p className="text-xs font-medium uppercase text-blue-700">{product.category} · {product.sourceType === "platform" ? "Platform catalogue" : "Store selection"}</p>
                  <h3 className="font-semibold text-slate-900">{product.title}</h3>
                  {product.description && <p className="line-clamp-2 text-sm text-slate-500">{product.description}</p>}
                  <p className="text-xl font-bold text-slate-950">₹{Number(product.price).toLocaleString("en-IN")}</p>
                  <p className="text-xs text-slate-500">Available from {product.merchantName}</p>
                  <a className="block rounded-lg bg-slate-900 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-slate-700" href={`${API_BASE_URL}/saas/stores/public/${encodeURIComponent(slug)}/out/${product._id}${product.sourceType === "platform" ? "?source=platform" : "?source=owner"}`} target="_blank" rel="noopener noreferrer">View at {product.merchantName}</a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
