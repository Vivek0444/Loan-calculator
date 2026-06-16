import Link from "next/link";
import { useTranslations } from "next-intl";
import { GRIEVANCE_OFFICER, LOAN_CATEGORIES, SITE } from "@/config/site";

export function SiteFooter() {
  const t = useTranslations("footer");
  const tLegal = useTranslations("legal");

  const COMPANY_LINKS = [
    { href: "/about", label: t("about") },
    { href: "/contact", label: t("contact") },
    { href: "/privacy", label: t("privacy") },
    { href: "/terms", label: t("terms") },
    { href: "/grievance", label: t("grievance") },
  ];

  return (
    <footer className="border-t border-white/[0.06] bg-[#030303]">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        {/* Top grid */}
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-white">
                <span className="text-amber-400">◆</span> {SITE.name}
              </span>
            </Link>
            <p className="mt-4 text-sm text-zinc-600 leading-relaxed max-w-xs">
              {SITE.description}
            </p>
          </div>

          {/* Loan products */}
          <div>
            <h3 className="text-xs font-semibold tracking-widest text-zinc-600 uppercase">
              {t("categoriesHeading")}
            </h3>
            <ul className="mt-4 space-y-3">
              {LOAN_CATEGORIES.slice(0, 6).map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/loans/${category.slug}`}
                    className="text-sm text-zinc-500 hover:text-white transition-colors duration-150"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-xs font-semibold tracking-widest text-zinc-600 uppercase">
              {t("companyHeading")}
            </h3>
            <ul className="mt-4 space-y-3">
              {COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-zinc-500 hover:text-white transition-colors duration-150"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Grievance */}
          <div>
            <h3 className="text-xs font-semibold tracking-widest text-zinc-600 uppercase">
              {t("grievanceHeading")}
            </h3>
            <address className="mt-4 space-y-2 text-sm text-zinc-600 not-italic">
              <p className="text-zinc-400 font-medium">{GRIEVANCE_OFFICER.name}</p>
              <p>{GRIEVANCE_OFFICER.title}</p>
              <p>
                <a
                  href={`mailto:${GRIEVANCE_OFFICER.email}`}
                  className="hover:text-zinc-300 transition-colors duration-150"
                >
                  {GRIEVANCE_OFFICER.email}
                </a>
              </p>
              <p>
                <a
                  href={`tel:${GRIEVANCE_OFFICER.phone}`}
                  className="hover:text-zinc-300 transition-colors duration-150"
                >
                  {GRIEVANCE_OFFICER.phone}
                </a>
              </p>
            </address>
            <p className="mt-4 text-xs text-zinc-700 leading-relaxed">
              {t.rich("rbiEscalation", {
                link: (chunks) => (
                  <a
                    href="https://cms.rbi.org.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-zinc-400 transition-colors"
                  >
                    {chunks}
                  </a>
                ),
              })}
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-14 border-t border-white/[0.05] pt-8 space-y-2">
          <p className="text-[11px] text-zinc-700 leading-relaxed">
            {tLegal("footerDisclosure")}
          </p>
          <p className="text-[11px] text-zinc-700 leading-relaxed">
            {tLegal("interestRateDisclaimer")} {tLegal("resultsDisclaimer")}
          </p>
          <p className="text-[11px] text-zinc-800 pt-2">
            {t("copyright", { year: new Date().getFullYear(), siteName: SITE.name })}
          </p>
        </div>
      </div>
    </footer>
  );
}
