import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import Container from "./Container";
import { RoyalJewelersLogo } from "../ui/Icons";
import { useAuth } from "../../hooks/useAuth";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, cartCount, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { label: "Home", to: "/", end: true },
    { label: "Shop", to: "/dashboard" },
    { label: "My orders", to: "/orders" },
    ...(user?.role === "admin" ? [{ label: "Admin", to: "/admin" }] : []),
    { label: `Cart (${cartCount})`, to: "/cart" },
  ];

  const linkClass = ({ isActive }) =>
    `rounded-md px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
      isActive
        ? "bg-white/15 text-white"
        : "text-slate-200 hover:bg-white/10 hover:text-white"
    }`;

  async function handleLogout() {
    await logout();
    setOpen(false);
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-30 bg-[#1a154b] text-white shadow-xs">
      <Container className="flex h-16 items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-[#d4ad4a]"
        >
          <RoyalJewelersLogo className="h-8 w-8 shrink-0" />
          <span className="font-serif">Royal Jewelers</span>
        </Link>

        <nav className="hidden items-center gap-1.5 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={linkClass}
            >
              {item.label}
            </NavLink>
          ))}

          {user ? (
            <div className="ml-2 flex items-center gap-2 border-l border-white/15 pl-3">
              <span className="text-xs font-medium text-[#e6c770]">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="cursor-pointer rounded-md bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                Sign out
              </button>
            </div>
          ) : (
            <NavLink to="/login" className={linkClass}>
              Sign in
            </NavLink>
          )}
        </nav>

        <button
          type="button"
          className="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-md border border-white/20 px-3 text-xs font-semibold text-white hover:bg-white/10 md:hidden"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div className="border-t border-white/10 bg-[#15113e] md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setOpen(false)}
                className={linkClass}
              >
                {item.label}
              </NavLink>
            ))}

            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="mt-1 cursor-pointer rounded-md bg-white/10 px-3 py-2 text-left text-xs font-semibold text-white hover:bg-white/20"
              >
                Sign out ({user.name})
              </button>
            ) : (
              <NavLink
                to="/login"
                onClick={() => setOpen(false)}
                className={linkClass}
              >
                Sign in
              </NavLink>
            )}
          </Container>
        </div>
      )}
    </header>
  );
}
