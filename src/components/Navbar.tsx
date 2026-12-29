"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useDialogA11y } from "@/lib/use-dialog-a11y";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "New Arrivals", href: "/shop?category=new-arrivals" },
  { label: "Collections", href: "/#collections" },
  { label: "About Us", href: "/about" },
];

const ANNOUNCEMENTS = [
  "FREE EXPRESS SHIPPING ON ORDERS OVER ₹2,999",
  "DROP 04 — HEAVYWEIGHT ESSENTIALS LIVE NOW",
  "USE CODE XYZ10 FOR 10% OFF ORDERS ABOVE ₹1,999",
  "ARCHIVE RELEASE — UP TO 15% OFF SELECTED PIECES",
];

function DesktopNavLinks({ pathname }: { pathname: string }) {
  const searchParams = useSearchParams();
  const isNewArrivals = searchParams.get("category") === "new-arrivals";

  return (
    <nav aria-label="Primary" className="hidden lg:flex items-center gap-8 xl:gap-10">
      {NAV_LINKS.map((link) => {
        let active = false;
        if (link.href === "/") {
          active = pathname === "/";
        } else if (link.href === "/shop") {
          active = pathname === "/shop" && !isNewArrivals;
        } else if (link.href === "/shop?category=new-arrivals") {
          active = pathname === "/shop" && isNewArrivals;
        } else if (link.href === "/about") {
          active = pathname.startsWith("/about");
        }
        return (
          <Link
            key={link.label}
            href={link.href}
            className={`text-[11px] uppercase tracking-[0.2em] font-medium transition-colors relative py-1 ${
              active
                ? "text-obsidian"
                : "text-obsidian/75 hover:text-obsidian"
            }`}
          >
            {link.label}
            {active && (
              <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-obsidian" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, openCart } = useCart();
  const { user } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [tickerIdx, setTickerIdx] = useState(0);

  const searchDialogRef = useRef<HTMLDivElement>(null);
  const mobileDrawerRef = useRef<HTMLElement>(null);

  useDialogA11y(searchOpen, searchDialogRef, () => setSearchOpen(false));
  useDialogA11y(mobileOpen, mobileDrawerRef, () => setMobileOpen(false));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    if (trimmed) {
      router.push(`/shop?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-obsidian focus:text-bone focus:text-xs focus:uppercase focus:tracking-widest"
      >
        Skip to content
      </a>

      {/* Announcement Bar */}
      <div className="bg-obsidian text-bone text-[9px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.22em] uppercase py-2.5 px-3 sm:px-4 border-b border-white/10 relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto flex items-center justify-center text-center min-h-[16px]">
          <AnimatePresence mode="wait">
            <motion.p
              key={tickerIdx}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="font-medium leading-snug"
            >
              {ANNOUNCEMENTS[tickerIdx]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className={`sticky top-0 z-50 transition-colors duration-300 border-b ${
          scrolled
            ? "bg-canvas/95 backdrop-blur-md border-obsidian/15"
            : "bg-canvas border-obsidian/10"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 lg:h-[72px] flex items-center justify-between gap-4">
          {/* Left: Mobile Menu + Brand Mark */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-obsidian hover:opacity-75 transition-opacity"
            >
              <Menu className="w-5 h-5 stroke-[1.6]" />
            </button>

            <Link
              href="/"
              className="font-display text-2xl lg:text-[26px] font-extrabold tracking-[0.14em] uppercase text-obsidian flex items-baseline gap-1.5"
            >
              <span>XYZ</span>
              <span className="text-[9px] font-sans font-semibold tracking-[0.26em] text-espresso hidden sm:inline">
                ATELIER
              </span>
            </Link>
          </div>

          {/* Center: Desktop Nav Links */}
          <Suspense fallback={<div className="hidden lg:block w-96" />}>
            <DesktopNavLinks pathname={pathname} />
          </Suspense>

          {/* Right: Search, Account, Admin, Bag */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="p-2 text-obsidian/80 hover:text-obsidian transition-colors flex items-center gap-1.5"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
              <span className="sr-only xl:not-sr-only xl:inline text-[11px] uppercase tracking-[0.18em]">
                Search
              </span>
              <span className="sr-only"> products</span>
            </button>

            <Link
              href={user?.role === "admin" ? "/admin" : "/account"}
              className="p-2 text-obsidian/80 hover:text-obsidian transition-colors flex items-center gap-1.5"
            >
              {user?.role === "admin" ? (
                <ShieldCheck className="w-[18px] h-[18px] stroke-[1.6] text-espresso" aria-hidden="true" />
              ) : (
                <User className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
              )}
              <span className="sr-only xl:not-sr-only xl:inline text-[11px] uppercase tracking-[0.18em]">
                {user
                  ? user.role === "admin"
                    ? "Admin"
                    : user.name.split(" ")[0]
                  : "Account"}
              </span>
              <span className="sr-only">{user ? " studio account" : " sign in"}</span>
            </Link>

            <button
              type="button"
              onClick={openCart}
              className="p-2 -mr-2 text-obsidian hover:opacity-75 transition-opacity flex items-center gap-2 relative"
            >
              <ShoppingBag className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only sm:inline text-[11px] uppercase tracking-[0.18em] font-medium">
                Bag
              </span>
              <span
                data-testid="cart-count"
                className="min-w-[20px] h-5 px-1.5 bg-obsidian text-bone text-[10px] font-semibold flex items-center justify-center tabular-nums"
              >
                {itemCount}
              </span>
              <span className="sr-only">
                {" "}
                {itemCount === 1 ? "item" : "items"}, open shopping bag
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-obsidian/45 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              ref={searchDialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Search Archive"
              tabIndex={-1}
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-canvas border border-obsidian/20 p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] uppercase tracking-[0.24em] text-[#57524B]">
                  Search Archive
                </span>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1 text-obsidian/75 hover:text-obsidian"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleSearchSubmit} className="flex gap-2">
                <label htmlFor="global-search-input" className="sr-only">
                  Search garments
                </label>
                <input
                  id="global-search-input"
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search oversized tees, hoodies, cargo trousers..."
                  className="flex-1 bg-transparent border-b border-obsidian/35 focus:border-obsidian py-3 text-sm sm:text-base outline-none placeholder:text-[#5C5750]"
                />
                <button
                  type="submit"
                  className="bg-obsidian text-bone px-5 py-3 text-[11px] uppercase tracking-[0.2em] font-medium hover:bg-charcoal transition-colors flex items-center gap-2"
                >
                  <span>Search</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
              <div className="mt-5 flex flex-wrap gap-2">
                {["Oversized", "Hoodie", "Trouser", "Cargo", "Supima"].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      router.push(`/shop?search=${encodeURIComponent(tag)}`);
                    }}
                    className="px-3 py-1.5 border border-obsidian/20 text-[11px] uppercase tracking-[0.15em] text-obsidian/80 hover:bg-obsidian hover:text-bone transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] bg-obsidian/50 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              ref={mobileDrawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile Navigation"
              tabIndex={-1}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-[82vw] max-w-sm h-full bg-canvas border-r border-obsidian/15 flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-obsidian/10">
                  <span className="font-display text-xl font-extrabold tracking-[0.16em]">
                    XYZ ATELIER
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="p-1.5 text-obsidian/75 hover:text-obsidian"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav aria-label="Mobile" className="mt-6 flex flex-col gap-1">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="py-3.5 text-sm uppercase tracking-[0.2em] font-medium border-b border-obsidian/10 flex items-center justify-between text-obsidian"
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="w-4 h-4 text-[#57524B]" />
                    </Link>
                  ))}
                  <Link
                    href="/size-guide"
                    onClick={() => setMobileOpen(false)}
                    className="py-3.5 text-sm uppercase tracking-[0.2em] font-medium border-b border-obsidian/10 flex items-center justify-between text-obsidian/85"
                  >
                    <span>Size Guide</span>
                    <ArrowRight className="w-4 h-4 text-[#57524B]" />
                  </Link>
                  <Link
                    href="/contact"
                    onClick={() => setMobileOpen(false)}
                    className="py-3.5 text-sm uppercase tracking-[0.2em] font-medium border-b border-obsidian/10 flex items-center justify-between text-obsidian/85"
                  >
                    <span>Contact</span>
                    <ArrowRight className="w-4 h-4 text-[#57524B]" />
                  </Link>
                </nav>
              </div>

              <div className="pt-6 border-t border-obsidian/10 flex flex-col gap-3">
                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="w-full py-3 bg-obsidian text-bone text-center text-[11px] uppercase tracking-[0.2em] font-medium"
                >
                  {user ? `Account (${user.name.split(" ")[0]})` : "Sign In / Register"}
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="w-full py-2.5 border border-obsidian/30 text-obsidian text-center text-[11px] uppercase tracking-[0.2em]"
                >
                  Admin Studio
                </Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
