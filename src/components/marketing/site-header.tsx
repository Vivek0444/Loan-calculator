"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Menu, X } from "lucide-react";
import { LocaleSwitcher } from "@/components/marketing/locale-switcher";
import { LOAN_CATEGORIES, SITE } from "@/config/site";

const NAV = [
  { href: "/#loan-categories", label: "Loans" },
  { href: "/#how-it-works",   label: "How it works" },
  { href: "/calculators/emi-calculator", label: "EMI Calculator" },
  { href: "/#faq",            label: "FAQ" },
];

export function SiteHeader() {
  const t = useTranslations("common");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Lock body scroll when mobile menu open */
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-black/85 backdrop-blur-2xl border-b border-white/[0.06] shadow-[0_1px_0_rgba(255,255,255,0.04)]"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-white text-[17px] tracking-tight">
            <span className="text-amber-400 text-xl leading-none">◆</span>
            {SITE.name}
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-7">
            {NAV.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-zinc-400 hover:text-white transition-colors duration-150"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden lg:flex items-center gap-4">
            <LocaleSwitcher />
            <Link
              href="/advisor"
              className="text-sm text-zinc-400 hover:text-white transition-colors px-2 py-1"
            >
              {t("talkToAdvisor")}
            </Link>
            <Link
              href="/apply"
              className="rounded-full bg-amber-400 px-5 py-2 text-sm font-semibold text-black transition-all duration-200 hover:bg-amber-300 hover:scale-[1.04] active:scale-[0.98]"
            >
              {t("checkEligibility")}
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className="lg:hidden rounded-lg p-2 text-zinc-400 hover:text-white transition-colors"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </header>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/95 backdrop-blur-2xl lg:hidden flex flex-col pt-16"
          >
            <nav className="flex flex-col gap-1 px-6 py-8">
              <p className="mb-3 text-[10px] font-semibold tracking-[0.15em] text-zinc-600 uppercase">
                Navigate
              </p>
              {NAV.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-base font-medium text-zinc-300 hover:bg-white/5 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}

              <div className="my-4 h-px bg-white/[0.06]" />

              <p className="mb-3 text-[10px] font-semibold tracking-[0.15em] text-zinc-600 uppercase">
                Loan types
              </p>
              {LOAN_CATEGORIES.slice(0, 6).map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/loans/${cat.slug}`}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-zinc-500 hover:bg-white/5 hover:text-white transition-colors"
                >
                  {cat.name}
                </Link>
              ))}

              <div className="mt-8 flex flex-col gap-3">
                <div className="px-1">
                  <LocaleSwitcher />
                </div>
                <Link
                  href="/advisor"
                  onClick={() => setOpen(false)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-3 text-center text-sm font-medium text-white"
                >
                  {t("talkToAdvisor")}
                </Link>
                <Link
                  href="/apply"
                  onClick={() => setOpen(false)}
                  className="w-full rounded-xl bg-amber-400 py-3 text-center text-sm font-semibold text-black"
                >
                  {t("checkEligibility")}
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
