import { AlignJustify, Bell, LogOut, Search } from "lucide-react";
import { Button } from "../ui/button";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "@/store/auth-slice";

function AdminHeader({ setOpen }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  return <header className="admin-header flex h-[68px] items-center justify-between gap-4 px-4 sm:px-7">
    <div className="flex items-center gap-3"><Button variant="outline" onClick={() => setOpen(true)} className="border-white/10 bg-white/5 text-white hover:bg-white/10 lg:hidden"><AlignJustify size={18}/><span className="sr-only">Toggle menu</span></Button><div className="hidden text-sm text-white/45 sm:block">Workspace <span className="mx-2 text-white/20">/</span><span className="font-medium text-white/80">Administration</span></div></div>
    <div className="flex items-center gap-3"><div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-3 py-2 text-xs text-white/35 md:flex"><Search size={14}/> Secure admin workspace</div><span className="admin-header-avatar">{(user?.userName || "A").slice(0,1).toUpperCase()}</span><div className="hidden sm:block"><p className="text-xs font-semibold text-white">{user?.userName || "Administrator"}</p><p className="text-[10px] text-white/40">Administrator</p></div><Button variant="outline" onClick={() => dispatch(logoutUser())} className="border-white/10 bg-white/[.04] text-white hover:bg-white/10"><LogOut size={16}/><span className="ml-2 hidden sm:inline">Logout</span></Button></div>
  </header>;
}
export default AdminHeader;