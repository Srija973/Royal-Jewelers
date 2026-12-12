import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Layout({ cartCount, outletContext }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f6fb] text-[#1a154b]">
      <Navbar cartCount={cartCount} />
      <main className="flex-1">
        <Outlet context={outletContext} />
      </main>
      <Footer />
    </div>
  );
}
