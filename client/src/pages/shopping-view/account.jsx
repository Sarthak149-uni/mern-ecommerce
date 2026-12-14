import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Package, MapPin, Store, ArrowRight, ShieldCheck } from "lucide-react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import ShoppingOrders from "@/components/shopping-view/orders";
import Address from "@/components/shopping-view/address";
import PersonalizedSections from "@/components/shopping-view/personalized-sections";

function ShoppingAccount() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const initials = (user?.userName || user?.email || "U").slice(0, 1).toUpperCase();

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="border-b bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 px-4 py-10 text-white md:py-14">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-white/20"><AvatarFallback className="bg-white text-xl font-bold text-slate-950">{initials}</AvatarFallback></Avatar>
            <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">Your SHOP IT account</p><h1 className="mt-1 text-2xl font-bold md:text-3xl">Welcome back, {user?.userName || "shopper"}</h1><p className="mt-1 text-sm text-slate-300">{user?.email || "Manage your shopping activity in one place."}</p></div>
          </div>
          <Button onClick={() => navigate("/shop/listing")} className="bg-white text-slate-950 hover:bg-slate-100">Continue shopping <ArrowRight className="ml-2 h-4 w-4" /></Button>
        </div>
      </section>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 md:py-10">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="border-slate-200 shadow-sm"><CardContent className="flex items-center gap-3 p-5"><span className="rounded-xl bg-blue-50 p-3 text-blue-700"><Package className="h-5 w-5" /></span><div><p className="font-semibold">Your orders</p><p className="text-xs text-slate-500">Track purchases and status</p></div></CardContent></Card>
          <Card className="border-slate-200 shadow-sm"><CardContent className="flex items-center gap-3 p-5"><span className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><MapPin className="h-5 w-5" /></span><div><p className="font-semibold">Saved addresses</p><p className="text-xs text-slate-500">Manage delivery details</p></div></CardContent></Card>
          <Card className="border-slate-200 shadow-sm"><CardContent className="flex items-center gap-3 p-5"><span className="rounded-xl bg-violet-50 p-3 text-violet-700"><Store className="h-5 w-5" /></span><div><p className="font-semibold">Affiliate workspace</p><p className="text-xs text-slate-500">Build your own storefront</p></div><Button size="sm" variant="ghost" onClick={() => navigate("/shop/store-dashboard")} aria-label="Open affiliate workspace"><ArrowRight className="h-4 w-4" /></Button></CardContent></Card>
        </div>
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-emerald-600" /><div><h2 className="font-semibold text-slate-950">Account activity</h2><p className="text-sm text-slate-500">Review your orders and keep delivery information up to date.</p></div></div>
          <Tabs defaultValue="orders" className="w-full">
            <TabsList className="grid h-auto w-full grid-cols-2 rounded-xl bg-slate-100 p-1 sm:w-[360px]">
              <TabsTrigger value="orders" className="rounded-lg py-2"><Package className="mr-2 h-4 w-4" />Orders</TabsTrigger>
              <TabsTrigger value="address" className="rounded-lg py-2"><MapPin className="mr-2 h-4 w-4" />Addresses</TabsTrigger>
            </TabsList>
            <TabsContent value="orders" className="mt-5"><ShoppingOrders /></TabsContent>
            <TabsContent value="address" className="mt-5"><Address /></TabsContent>
          </Tabs>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"><div className="mb-5"><h2 className="text-xl font-bold text-slate-950">Your shopping preferences</h2><p className="mt-1 text-sm text-slate-500">Saved products and your recent discoveries, synced to your account.</p></div><PersonalizedSections variant="account" /></section>
      </div>
    </main>
  );
}

export default ShoppingAccount;
