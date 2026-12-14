import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const API = import.meta.env.PROD ? "/api" : import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const api = axios.create({ baseURL: API, withCredentials: true });
const emptyPrices = { starter: "", growth: "", pro: "" };

export default function AdminSaasPayments() {
  const [requests, setRequests] = useState([]);
  const [settings, setSettings] = useState({ qrImageUrl: "", prices: emptyPrices });
  const [qrFile, setQrFile] = useState(null);
  const [status, setStatus] = useState("pending");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [requestResult, settingsResult] = await Promise.all([
      api.get("/admin/saas/payment-requests", { params: { status } }),
      api.get("/saas/stores/payment-options"),
    ]);
    setRequests(requestResult.data.data || []);
    setSettings(settingsResult.data.data || { qrImageUrl: "", prices: emptyPrices });
  }, [status]);
  useEffect(() => {
    load().catch((e) => {
      const code = e.response?.status;
      setError(code === 401 || code === 403
        ? "Your admin session could not be verified. Please sign out, sign in again, and reopen SaaS Payments."
        : e.response?.data?.message || "Billing data could not be loaded. Please retry in a moment.");
    });
  }, [load]);

  const uploadQr = async () => {
    if (!qrFile) return settings.qrImageUrl;
    const body = new FormData();
    body.append("my_file", qrFile);
    const result = await api.post("/admin/products/upload-image", body);
    return result.data.result.secure_url;
  };

  const saveSettings = async (event) => {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const qrImageUrl = await uploadQr();
      await api.put("/admin/saas/payment-settings", {
        qrImageUrl,
        prices: Object.fromEntries(["starter", "growth", "pro"].map((key) => [key, Number(settings.prices[key] || 0)])),
      });
      setQrFile(null);
      setMessage("Payment QR and plan prices saved.");
      await load();
    } catch (e) { setError(e.response?.data?.message || "Unable to save payment settings."); }
    finally { setBusy(false); }
  };

  const review = async (id, action) => {
    const note = window.prompt(action === "approve" ? "Optional admin note:" : "Reason for rejection:");
    if (note === null) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const result = await api.patch(`/admin/saas/payment-requests/${id}/review`, { action, adminNote: note });
      setMessage(result.data.message);
      await load();
    } catch (e) { setError(e.response?.data?.message || "Unable to review payment."); }
    finally { setBusy(false); }
  };

  return <div className="admin-billing-page mx-auto w-full max-w-6xl space-y-6">
    <header><h1 className="text-2xl font-bold">SaaS subscriptions & payments</h1><p className="text-sm text-muted-foreground">Configure your UPI QR and verify every payment manually before activating a plan.</p></header>
    {message && <p role="status" className="admin-billing-alert success">{message}</p>}
    {error && <p role="alert" className="admin-billing-alert error">{error}</p>}
    <Card className="admin-billing-card"><CardHeader><CardTitle>Payment configuration</CardTitle></CardHeader><CardContent>
      <form onSubmit={saveSettings} className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2"><label className="text-sm font-medium">Your UPI QR image</label>
          {settings.qrImageUrl && <img src={settings.qrImageUrl} alt="Configured UPI payment QR" className="h-48 w-48 rounded-xl border border-white/10 bg-white object-contain p-3" />}
          <Input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setQrFile(e.target.files?.[0] || null)} />
          <p className="text-xs text-muted-foreground">Upload the QR image you supplied. It will be stored in your configured Cloudinary account.</p>
        </div>
        {["starter", "growth", "pro"].map((plan) => <div className="space-y-2" key={plan}><label className="text-sm font-medium capitalize">{plan} plan price (INR)</label><Input type="number" min="0" step="1" value={settings.prices?.[plan] ?? ""} onChange={(e) => setSettings((s) => ({ ...s, prices: { ...s.prices, [plan]: e.target.value } }))} required /></div>)}
        <div className="md:col-span-2"><Button disabled={busy}>{busy ? "Saving..." : "Save payment settings"}</Button></div>
      </form>
    </CardContent></Card>
    <Card className="admin-billing-card"><CardHeader><CardTitle>Payment verification queue</CardTitle></CardHeader><CardContent className="space-y-4">
      <div className="flex flex-wrap gap-2">{["pending", "approved", "rejected"].map((item) => <Button key={item} size="sm" variant={status === item ? "default" : "outline"} onClick={() => setStatus(item)} className="capitalize">{item}</Button>)}</div>
      {requests.length === 0 ? <p className="py-6 text-sm text-muted-foreground">No {status} payment requests.</p> : requests.map((item) => <div key={item._id} className="admin-payment-request space-y-3 rounded-lg border p-4">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-semibold">{item.storeId?.name || "Store"} · {item.planCode?.toUpperCase()}</h3><p className="text-sm text-muted-foreground">{item.ownerUserId?.userName} ({item.ownerUserId?.email})</p></div><strong>₹{Number(item.amount).toLocaleString("en-IN")}</strong></div>
        <p className="text-sm">UPI transaction reference: <strong>{item.transactionReference}</strong></p>
        <a href={item.paymentProofUrl} target="_blank" rel="noreferrer" className="text-sm text-violet-300 underline hover:text-violet-200">Open payment proof</a>
        <p className="text-xs text-muted-foreground">Submitted {new Date(item.createdAt).toLocaleString("en-IN")}</p>
        {item.status === "pending" && <div className="flex gap-2"><Button size="sm" disabled={busy} onClick={() => review(item._id, "approve")}>Approve & activate</Button><Button size="sm" variant="destructive" disabled={busy} onClick={() => review(item._id, "reject")}>Reject</Button></div>}
        {item.adminNote && <p className="text-sm text-muted-foreground">Admin note: {item.adminNote}</p>}
      </div>)}
    </CardContent></Card>
  </div>;
}
