"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { FAQS } from "@/config/site";
import { FadeIn } from "./fade-in";

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-white/[0.07]">
      <button
        className="flex w-full items-center justify-between gap-6 py-6 text-left"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="text-base font-medium text-white">{question}</span>
        <span className="shrink-0 flex size-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-400 transition-colors hover:bg-white/[0.08]">
          {open ? <Minus className="size-3.5" /> : <Plus className="size-3.5" />}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <p className="pb-7 text-[15px] text-zinc-400 leading-relaxed max-w-2xl">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FaqSection() {
  return (
    <section id="faq" className="py-28 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <FadeIn className="text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-amber-400 uppercase mb-4">
            FAQ
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-white leading-[1.08] tracking-tight">
            Good questions.
          </h2>
          <p className="mt-5 text-base text-zinc-500">
            Everything you need to know before checking your eligibility.
          </p>
        </FadeIn>

        <FadeIn delay={0.1} className="mt-14 border-t border-white/[0.07]">
          {FAQS.map((faq) => (
            <FaqItem key={faq.question} question={faq.question} answer={faq.answer} />
          ))}
        </FadeIn>
      </div>
    </section>
  );
}
