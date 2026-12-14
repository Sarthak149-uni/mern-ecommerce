import { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const API = import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL || "http://localhost:5000/api");
const api = axios.create({ baseURL: API, withCredentials: true });
const paidPlans = ["starter", "growth", "pro"];

export default function SaasBilling({ stores }) {
  const [options, setOptions] = useState(null);
  const [storeId, setStoreId] = useState(stores[0]?._id || "");
  const [planCode, setPlanCode] = useState("starter");
  const [transactionReference, setTransactionReference] = useState("");
  const [proofFile, setProofFile] = useState(null);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [subscriptionMessage, setSubscriptionMessage] = useState("");
  const [subscriptionError, setSubscriptionError] = useState("");

  const load = async () => {
    const [settings, payments] = await Promise.all([api.get("/saas/stores/payment-options"), api.get("/saas/stores/payment-requests/mine")]);
    setOptions(settings.data.data);
    setHistory(payments.data.data || []);
  };
  useEffect(() => { load().catch((e) => setError(e.response?.data?.message || "Unable to load payment options.")); }, []);
  useEffect(() => { if (!storeId && stores[0]?._id) setStoreId(stores[0]._id); }, [stores, storeId]);

  const cancelSubscription = async () => {
    const store = stores.find((item) => item._id === storeId);
    if (!store?.subscription || store.subscription.planCode === "free") return;
    if (!window.confirm("Schedule cancellation at the end of this paid period? Your plan stays active until its expiry date.")) return;
    setBusy(true); setSubscriptionError(""); setSubscriptionMessage("");
    try {
      const result = await api.post("/saas/stores/" + storeId + "/subscription/cancel");
      setSubscriptionMessage(result.data.message);
      await load();
    } catch (e) { setSubscriptionError(e.response?.data?.message || "Unable to schedule cancellation."); }
    finally { setBusy(false); }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!proofFile) { setError("Upload your payment screenshot first."); return; }
    setBusy(true); setError(""); setMessage("");
    try {
      const form = new FormData(); form.append("payment_proof", proofFile);
      const uploaded = await api.post("/saas/stores/payment-proof", form);
      const result = await api.post("/saas/stores/payment-requests", { storeId, planCode, transactionReference, paymentProofUrl: uploaded.data.data.url });
      setMessage(result.data.message);
      setTransactionReference(""); setProofFile(null);
      await load();
    } catch (e) { setError(e.response?.data?.message || "Unable to submit payment."); }
    finally { setBusy(false); }
  };

  return <div className="space-y-4">
    <Card><CardHeader><CardTitle>Subscription status & renewal</CardTitle></CardHeader><CardContent className="space-y-3">
      {stores.map((store) => <div key={store._id} className="rounded-lg border p-3 text-sm">
        <p className="font-semibold">{store.name} · {(store.subscription?.planCode || "free").toUpperCase()}</p>
        <p>Status: <strong className="capitalize">{store.subscription?.status || "active"}</strong></p>
        {store.subscription?.currentPeriodEnd && <p>Current period ends: {new Date(store.subscription.currentPeriodEnd).toLocaleString("en-IN")}</p>}
        {store.subscription?.cancelAtPeriodEnd && <p className="text-amber-700">Cancellation is scheduled for the end of this period. You can renew by submitting a new payment request.</p>}
        {store.subscription?.status === "active" && store.subscription?.planCode !== "free" && !store.subscription?.cancelAtPeriodEnd && <Button type="button" size="sm" variant="outline" disabled={busy || store._id !== storeId} onClick={cancelSubscription}>Cancel at period end</Button>}
      </div>)}
      {subscriptionMessage && <p role="status" className="text-sm text-green-700">{subscriptionMessage}</p>}
      {subscriptionError && <p role="alert" className="text-sm text-red-700">{subscriptionError}</p>}
    </CardContent></Card>
    <Card><CardHeader><CardTitle>Renew or upgrade your store plan</CardTitle></CardHeader><CardContent className="space-y-4">
      {!options?.qrImageUrl ? <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">The administrator has not configured the payment QR yet.</p> : <>
        <div className="grid gap-5 md:grid-cols-[220px_1fr]">
          <div className="space-y-2"><img src={options.qrImageUrl} alt="Scan to pay using UPI" className="w-full rounded-lg border bg-white p-2" /><p className="text-center text-xs text-muted-foreground">Scan using your UPI app</p></div>
          <form onSubmit={submit} className="space-y-3">
            <div className="space-y-1"><label className="text-sm font-medium">Store</label><select className="h-10 w-full rounded-md border bg-white px-3 text-sm" value={storeId} onChange={(e) => setStoreId(e.target.value)}>{stores.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</select></div>
            <div className="space-y-1"><label className="text-sm font-medium">Choose plan</label><select className="h-10 w-full rounded-md border bg-white px-3 text-sm" value={planCode} onChange={(e) => setPlanCode(e.target.value)}>{paidPlans.map((p) => <option key={p} value={p}>{p.toUpperCase()} — {Number(options.prices?.[p] || 0) > 0 ? `₹${Number(options.prices[p]).toLocaleString("en-IN")}` : "Not available"}</option>)}</select></div>
            <p className="text-sm font-semibold">Amount: ₹{Number(options.prices?.[planCode] || 0).toLocaleString("en-IN")}</p>
            <div className="space-y-1"><label className="text-sm font-medium">UPI transaction reference</label><Input value={transactionReference} onChange={(e) => setTransactionReference(e.target.value)} minLength={6} maxLength={120} required /></div>
            <div className="space-y-1"><label className="text-sm font-medium">Payment screenshot</label><Input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setProofFile(e.target.files?.[0] || null)} required /></div>
            <p className="text-xs text-muted-foreground">Renewals are added after your existing paid period, so unused days are preserved. Your plan changes only after an administrator verifies and approves this payment. Each approved payment adds 30 days.</p>
            <Button disabled={busy || !storeId || Number(options.prices?.[planCode] || 0) <= 0}>{busy ? "Submitting..." : "I have paid — submit for verification"}</Button>
          </form>
        </div>
      </>}
      {message && <p role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-800">{message}</p>}
      {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    </CardContent></Card>
    <Card><CardHeader><CardTitle>Payment request history</CardTitle></CardHeader><CardContent className="space-y-2">
      {history.length === 0 ? <p className="text-sm text-muted-foreground">No payment requests submitted.</p> : history.map((item) => <div key={item._id} className="flex flex-wrap justify-between gap-2 border-b py-2 text-sm"><span>{item.planCode.toUpperCase()} · ₹{Number(item.amount).toLocaleString("en-IN")} · {item.transactionReference}</span><span className="font-semibold capitalize">{item.status}</span></div>)}
    </CardContent></Card>
  </div>;
}
