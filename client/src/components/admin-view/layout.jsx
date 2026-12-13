import { Outlet } from "react-router-dom";
import AdminSideBar from "./sidebar";
import AdminHeader from "./header";
import { useState } from "react";

function AdminLayout() {
  const [openSidebar, setOpenSidebar] = useState(false);
  return <div className="admin-shell flex min-h-screen w-full">
    <AdminSideBar open={openSidebar} setOpen={setOpenSidebar}/>
    <div className="flex min-w-0 flex-1 flex-col">
      <AdminHeader setOpen={setOpenSidebar}/>
      <main className="admin-main min-h-[calc(100vh-68px)] flex-1 p-4 sm:p-6 xl:p-8"><Outlet/></main>
    </div>
  </div>;
}
export default AdminLayout;