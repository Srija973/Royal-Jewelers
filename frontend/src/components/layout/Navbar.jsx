import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import Container from "./Container";
import { RoyalJewelersLogo } from "../ui/Icons";

export default function Navbar({ cartCount = 2 }) {
  const [open, setOpen] = useState(false);

  const navItems = [
    { label: "Shop", to: "/", end: true },
    { label: "My orders", to: "/orders" },
    { label: "Admin", to: "/admin" },
    { label: `Cart (${cartCount})`, to: "/cart" },
    { label: "Sign in", to: "/login" },
  ];

  const linkClass = ({ isActive }) =>
    `rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
      isActive
        ? "bg-white/15 text-white"
        : "text-slate-200 hover:bg-white/10 hover:text-white"
    }`;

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

        <nav className="hidden items-center gap-2 md:flex">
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
          </Container>
        </div>
      )}
    </header>
  );
}
