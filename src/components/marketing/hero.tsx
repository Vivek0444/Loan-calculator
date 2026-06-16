"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, MessageCircleQuestion, ShieldCheck } from "lucide-react";

const STATS = [
  { prefix: "₹", value: 500, suffix: " Cr+", label: "loans matched" },
  { prefix: "",  value: 50,  suffix: "+",    label: "lending partners" },
  { prefix: "",  value: 2,   suffix: " min", label: "to check eligibility" },
];

function CountUp({
  target,
  prefix = "",
  suffix = "",
}: {
  target: number;
  prefix?: string;
  suffix?: string;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const duration = 1600;
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          const ease = 1 - Math.pow(1 - t, 3);
          setCount(Math.round(ease * target));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}{count}{suffix}
    </span>
  );
}

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};
const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const item = {
  hidden:  { opacity: 0, y: 36 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.72, ease: EASE } },
};

export function Hero() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#050505] px-4 pt-24 pb-20 text-center">

      {/* Ambient orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute left-[20%] top-[25%] h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/[0.07] blur-[130px] animate-orb" />
        <div className="absolute right-[15%] bottom-[20%] h-[500px] w-[500px] rounded-full bg-blue-600/[0.05] blur-[110px] animate-orb-reverse" />
        <div className="absolute left-[60%] top-[60%] h-[400px] w-[400px] rounded-full bg-amber-300/[0.03] blur-[100px] animate-orb" style={{ animationDelay: "4s" }} />
      </div>

      {/* Subtle noise */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
        aria-hidden
      />

      <motion.div
        className="relative z-10 mx-auto max-w-5xl"
        variants={shouldReduceMotion ? {} : container}
        initial="hidden"
        animate="visible"
      >
        {/* Pill badge */}
        <motion.div variants={shouldReduceMotion ? {} : item}>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-zinc-400 backdrop-blur-sm">
            <span className="size-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(240,180,41,0.6)]" />
            AI-powered loan discovery for India
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          variants={shouldReduceMotion ? {} : item}
          className="mt-8 text-[clamp(3rem,8.5vw,7.5rem)] font-bold leading-[1.03] tracking-[-0.03em] text-white"
        >
          Smart borrowers
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500">
            check first.
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          variants={shouldReduceMotion ? {} : item}
          className="mx-auto mt-6 max-w-[520px] text-lg leading-relaxed text-zinc-400"
        >
          Instant AI eligibility check. Real offers from 50+ lenders.
          Compare, choose, and apply — completely free.
        </motion.p>

        {/* CTAs */}
        <motion.div
          variants={shouldReduceMotion ? {} : item}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <Link
            href="/apply"
            className="group inline-flex items-center gap-2 rounded-full bg-amber-400 px-9 py-4 text-[15px] font-semibold text-black transition-all duration-200 hover:bg-amber-300 hover:scale-[1.04] active:scale-[0.98] shadow-[0_0_32px_rgba(240,180,41,0.25)]"
          >
            Check Eligibility Free
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/advisor"
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-9 py-4 text-[15px] font-medium text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/[0.08] hover:scale-[1.04] active:scale-[0.98]"
          >
            <MessageCircleQuestion className="size-4 text-zinc-400" />
            Talk to AI Advisor
          </Link>
        </motion.div>

        {/* Trust line */}
        <motion.p
          variants={shouldReduceMotion ? {} : item}
          className="mt-5 flex items-center justify-center gap-2 text-xs text-zinc-600"
        >
          <ShieldCheck className="size-3.5 text-amber-400/70" />
          Free for borrowers · No fees · Secure & encrypted
        </motion.p>

        {/* Stats */}
        <motion.div
          variants={shouldReduceMotion ? {} : item}
          className="mx-auto mt-20 flex flex-col items-center gap-10 sm:flex-row sm:gap-0 sm:divide-x sm:divide-white/[0.08]"
        >
          {STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-1.5 sm:px-14">
              <p className="text-[2.2rem] font-bold text-white tracking-tight">
                {shouldReduceMotion ? (
                  <>{stat.prefix}{stat.value}{stat.suffix}</>
                ) : (
                  <CountUp prefix={stat.prefix} target={stat.value} suffix={stat.suffix} />
                )}
              </p>
              <p className="text-sm text-zinc-600">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Scroll hint */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-scroll-hint" aria-hidden>
        <div className="flex flex-col items-center gap-1.5">
          <div className="h-9 w-px bg-gradient-to-b from-transparent to-zinc-700" />
          <div className="size-1 rounded-full bg-zinc-600" />
        </div>
      </div>
    </section>
  );
}
