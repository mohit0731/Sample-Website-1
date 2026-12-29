import React from "react";
import Link from "next/link";
import { ArrowUpRight, Instagram, Mail, MapPin } from "lucide-react";
import { STUDIO_INFO } from "@/lib/format";

export function Footer() {
  return (
    <footer className="bg-obsidian text-bone border-t border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              href="/"
              className="font-display text-3xl font-extrabold tracking-[0.16em] uppercase inline-block"
            >
              XYZ
            </Link>
            <p className="text-xs sm:text-sm text-bone/80 leading-relaxed max-w-sm">
              Independent menswear house crafting architectural streetwear,
              heavyweight organic cotton tees, and enduring silhouettes in
              limited seasonal drops.
            </p>
            <div className="space-y-2 pt-2 text-xs text-bone/80">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-sand shrink-0" />
                <span>{STUDIO_INFO.addressLine}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-sand shrink-0" />
                <span>{STUDIO_INFO.email}</span>
              </p>
            </div>
          </div>

          {/* Shop */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-sand font-semibold">
              Shop
            </h3>
            <ul className="space-y-2.5 text-xs text-bone/85">
              <li>
                <Link href="/shop?category=new-arrivals" className="hover:text-white transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/shop?category=best-sellers" className="hover:text-white transition-colors">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link href="/shop?category=oversized-tees" className="hover:text-white transition-colors">
                  Oversized Tees
                </Link>
              </li>
              <li>
                <Link href="/shop?category=hoodies" className="hover:text-white transition-colors">
                  Hoodies &amp; Fleece
                </Link>
              </li>
              <li>
                <Link href="/shop?category=bottomwear" className="hover:text-white transition-colors">
                  Bottomwear
                </Link>
              </li>
              <li>
                <Link href="/shop?category=outerwear" className="hover:text-white transition-colors">
                  Outerwear
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Care */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-sand font-semibold">
              Client Care &amp; Atelier
            </h3>
            <ul className="space-y-2.5 text-xs text-bone/85">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition-colors">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/size-guide" className="hover:text-white transition-colors">
                  Size Guide
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="hover:text-white transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="hover:text-white transition-colors">
                  Return &amp; Refund Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Social */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-sand font-semibold">
              Legal &amp; Social
            </h3>
            <ul className="space-y-2.5 text-xs text-bone/85">
              <li>
                <Link href="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-white transition-colors">
                  Customer Account &amp; Orders
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition-colors">
                  Brand Owner Admin Studio
                </Link>
              </li>
            </ul>

            <div className="pt-4 flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/25 text-[11px] uppercase tracking-[0.18em] text-bone hover:bg-bone hover:text-obsidian transition-colors"
              >
                <Instagram className="w-3.5 h-3.5" />
                <span>@xyz.atelier</span>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-2 border border-white/25 text-[11px] uppercase tracking-[0.18em] text-bone hover:bg-bone hover:text-obsidian transition-colors"
              >
                <span>X / Journal</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-14 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-bone/75 tracking-wider">
          <p>© {new Date().getFullYear()} XYZ ATELIER MENSWEAR INDIA. ALL RIGHTS RESERVED.</p>
          <p>PRICES IN INR (₹) • SECURED BY RAZORPAY</p>
        </div>
      </div>
    </footer>
  );
}
