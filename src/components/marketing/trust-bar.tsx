const ITEMS = [
  "₹500 Cr+ loans matched",
  "50+ lending partners",
  "Instant AI eligibility check",
  "100% free for borrowers",
  "Secure & encrypted",
  "Personal · Home · Business",
  "Gold · Education · Car",
  "2-minute eligibility check",
  "MSME · Startup · LAP",
  "Compare 50+ offers",
  "No hidden fees ever",
  "RBI-compliant platform",
];

export function TrustBar() {
  const doubled = [...ITEMS, ...ITEMS];

  return (
    <div className="overflow-hidden border-y border-white/[0.06] bg-white/[0.015] py-4">
      <div className="flex w-max animate-marquee gap-14">
        {doubled.map((item, i) => (
          <div key={i} className="flex shrink-0 items-center gap-3">
            <span className="size-1.5 shrink-0 rounded-full bg-amber-400/70" />
            <span className="whitespace-nowrap text-sm font-medium text-zinc-500">
              {item}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
