"use client";

import React, { useState } from "react";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { STUDIO_INFO } from "@/lib/format";

export default function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Order & Sizing Inquiry");
  const [orderRef, setOrderRef] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, orderRef, message }),
      });
      if (res.ok) {
        setSent(true);
        setName("");
        setEmail("");
        setOrderRef("");
        setMessage("");
        showToast("Your message has been delivered to our concierge team.");
      } else {
        const data = (await res.json()) as { error?: string };
        showToast(data.error || "Could not send message.", "error");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
      <div className="max-w-2xl mb-12 space-y-3">
        <p className="text-[10px] uppercase tracking-[0.28em] text-espresso font-semibold">
          Client Concierge
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight">
          Contact Us
        </h1>
        <p className="text-xs sm:text-sm text-obsidian/80 leading-relaxed">
          Questions on garment sizing, express dispatch, returns, or wholesale
          appointments? Reach our Mumbai studio directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Studio Details */}
        <div className="lg:col-span-5 space-y-6">
          <div className="border border-obsidian/15 bg-stone/30 p-7 space-y-5">
            <h2 className="text-xs uppercase tracking-[0.22em] font-semibold">
              Mumbai Atelier &amp; Showroom
            </h2>
            <div className="space-y-4 text-xs text-obsidian/80">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-obsidian" />
                <span>{STUDIO_INFO.fullAddress}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 shrink-0 text-obsidian" />
                <span>{STUDIO_INFO.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 shrink-0 text-obsidian" />
                <span>{STUDIO_INFO.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 shrink-0 text-obsidian" />
                <span>{STUDIO_INFO.hours}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="border border-obsidian/15 p-7 sm:p-9 space-y-5 bg-canvas"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/75 mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-obsidian/25 focus:border-obsidian px-3.5 py-2.5 text-xs outline-none bg-transparent"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/75 mb-1.5"
                >
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-obsidian/25 focus:border-obsidian px-3.5 py-2.5 text-xs outline-none bg-transparent"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/75 mb-1.5"
                >
                  Topic *
                </label>
                <select
                  id="contact-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full border border-obsidian/25 focus:border-obsidian px-3.5 py-2.5 text-xs outline-none bg-canvas"
                >
                  <option>Order &amp; Sizing Inquiry</option>
                  <option>Exchange / Return Request</option>
                  <option>Payment &amp; Billing</option>
                  <option>Press &amp; Styling</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="contact-order-ref"
                  className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/75 mb-1.5"
                >
                  Order Number (Optional)
                </label>
                <input
                  id="contact-order-ref"
                  type="text"
                  value={orderRef}
                  onChange={(e) => setOrderRef(e.target.value)}
                  placeholder="XYZ-2026-..."
                  className="w-full border border-obsidian/25 focus:border-obsidian px-3.5 py-2.5 text-xs outline-none bg-transparent"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-[11px] uppercase tracking-[0.16em] text-obsidian/75 mb-1.5"
              >
                Message *
              </label>
              <textarea
                id="contact-message"
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can our concierge team assist you?"
                className="w-full border border-obsidian/25 focus:border-obsidian px-3.5 py-2.5 text-xs outline-none bg-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="px-8 py-3.5 bg-obsidian text-bone text-[11px] uppercase tracking-[0.22em] font-semibold hover:bg-charcoal transition-colors inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{sending ? "Sending..." : "Send Inquiry"}</span>
            </button>

            {sent && (
              <p className="text-xs text-espresso font-medium">
                Inquiry received. Expect a response within 1 business day.
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
