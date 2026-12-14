import { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const API = import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL || "http://localhost:5000/api");
const api = axios.create({ baseURL: API, withCredentials: true });
const number = (value) => Number(value || 0).toLocaleString("en-IN");

function BarList({ items, nameKey, emptyLabel }) {
  const max = Math.max(1, ...items.map((item) => Number(item.clicks || 0)));
  if (!items.length) return <p className="py-5 text-sm text-slate-500">{emptyLabel}</p>;
  return <div className="space-y-4">{items.map((item, index) => <div key={item.id || item.name || index} className="space-y-1">
    <div className="flex items-center justify-between gap-3 text-sm"><span className="truncate font-medium">{item[nameKey] || "Unknown"}</span><span className="shrink-0 text-slate-500">{number(item.clicks)}</span></div>
    <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{ width: (Number(item.clicks || 0) / max * 100) + "%" }} /></div>
  </div>)}</div>;
}

export default function StoreAnalytics({ storeId }) {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true); setError("");
    api.get("/saas/stores/" + storeId + "/analytics", { params: { days } })
      .then((response) => { if (active) setData(response.data.data); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || "Unable to load analytics."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [storeId, days]);

  const maxDaily = Math.max(1, ...(data?.trend || []).map((item) => item.clicks));
  const peakDay = (data?.trend || []).reduce((best, item) => item.clicks > (best?.clicks || 0) ? item : best, null);

  return <section className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Store analytics</h2><p className="text-sm text-slate-500">Outbound affiliate engagement for this storefront</p></div>
      <div className="flex items-center gap-2"><label htmlFor="analytics-range" className="text-sm font-medium">Period</label><select id="analytics-range" className="h-9 rounded-md border bg-white px-3 text-sm" value={days} onChange={(event) => setDays(Number(event.target.value))}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select></div>
    </div>
    {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {loading ? <Card><CardContent className="py-8 text-sm text-slate-500">Loading store analytics...</CardContent></Card> : data && <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardContent className="p-5"><p className="text-sm text-slate-500">Outbound clicks</p><p className="mt-2 text-3xl font-bold">{number(data.summary.clicks)}</p><p className="mt-1 text-xs text-slate-500">In selected period</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-slate-500">Available products</p><p className="mt-2 text-3xl font-bold">{number(data.summary.products)}</p><p className="mt-1 text-xs text-slate-500">{number(data.summary.ownerProducts)} store products · {number(data.summary.platformCatalogueSize)} platform catalogue</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-slate-500">Current plan</p><p className="mt-2 text-3xl font-bold uppercase">{data.summary.planCode}</p><p className="mt-1 text-xs capitalize text-slate-500">Subscription {data.summary.subscriptionStatus}</p></CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-slate-500">Peak click day</p><p className="mt-2 text-2xl font-bold">{peakDay ? number(peakDay.clicks) : "0"}</p><p className="mt-1 text-xs text-slate-500">{peakDay?.date || "No clicks yet"}</p></CardContent></Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2"><CardHeader><CardTitle>Daily outbound clicks</CardTitle></CardHeader><CardContent>
          {data.trend.every((item) => item.clicks === 0) ? <p className="py-8 text-sm text-slate-500">No outbound clicks recorded in this period. Share your storefront and check back when visitors open product links.</p> : <div className="flex h-56 items-end gap-1 border-b border-slate-200 pb-2">{data.trend.map((item) => <div key={item.date} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1" title={item.date + ": " + item.clicks + " clicks"}><span className="text-[10px] text-slate-500 opacity-0 group-hover:opacity-100">{item.clicks || ""}</span><div className="w-full max-w-6 rounded-t bg-blue-600" style={{ height: Math.max(item.clicks ? 4 : 0, item.clicks / maxDaily * 76) + "%" }} /><span className="text-[9px] text-slate-400">{days === 7 || item.date.endsWith("-01") || item.date.endsWith("-15") ? item.date.slice(5) : ""}</span></div>)}</div>}
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Top merchants</CardTitle></CardHeader><CardContent><BarList items={data.merchants} nameKey="name" emptyLabel="Merchant click data will appear here." /></CardContent></Card>
      </div>
      <Card><CardHeader><CardTitle>Top-performing products</CardTitle></CardHeader><CardContent><BarList items={data.topProducts} nameKey="title" emptyLabel="Product click data will appear here." /></CardContent></Card>
      <p className="rounded-md bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">{data.trackingNote}</p>
    </>}
  </section>;
}
