import { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const api = axios.create({ baseURL: API_BASE_URL, withCredentials: true });

export default function StoreDashboard() {
  const [stores, setStores] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadStores = async () => {
    try {
      const response = await api.get("/saas/stores/mine");
      setStores(response.data.data || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load your store workspace.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadStores(); }, []);

  const handleCreateStore = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await api.post("/saas/stores", { name, description, affiliateMode: "hybrid" });
      const created = response.data.data;
      setStores((current) => [{ ...created.store, subscription: created.subscription }, ...current]);
      setName("");
      setDescription("");
      setMessage("Your affiliate store workspace has been created.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create your store.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <header>
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-700">Affiliate SaaS</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">Your store workspace</h1>
          <p className="mt-2 max-w-2xl text-slate-600">Create your own affiliate storefront. Start with a free workspace and manage products and authorised affiliate links as the platform integrations become available.</p>
        </header>

        {message && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {loading ? <p className="text-slate-600">Loading your workspace...</p> : stores.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {stores.map((store) => (
              <Card key={store._id}>
                <CardHeader><CardTitle>{store.name}</CardTitle></CardHeader>
                <CardContent className="space-y-2 text-sm text-slate-600">
                  <p>{store.description || "Your affiliate storefront"}</p>
                  <p><strong>Store address:</strong> /store/{store.slug}</p>
                  <p><strong>Mode:</strong> {store.affiliateMode}</p>
                  <p><strong>Plan:</strong> {store.subscription?.planCode || "free"}</p>
                  <p><strong>Status:</strong> {store.status}</p>
                  <p className="rounded-md bg-amber-50 p-3 text-amber-900">Product imports, custom domains and paid plan upgrades will be enabled in upcoming releases. Add only affiliate links you are authorised to use.</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Create your first affiliate store</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateStore} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="store-name" className="text-sm font-medium">Store name</label>
                  <Input id="store-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Urban Finds" minLength={3} maxLength={80} required />
                </div>
                <div className="space-y-2">
                  <label htmlFor="store-description" className="text-sm font-medium">Short description</label>
                  <Textarea id="store-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What kind of products will your store feature?" maxLength={500} rows={4} />
                </div>
                <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-900">Hybrid mode is selected: your store is designed to support your own affiliate links alongside platform-managed integrations when available.</div>
                <Button type="submit" disabled={saving}>{saving ? "Creating store..." : "Create my store"}</Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
