import Link from "next/link";
import { ShieldCheck } from "lucide-react";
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
    <footer className="border-t border-border bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-heading text-lg font-bold">
              <ShieldCheck className="size-6 text-primary" aria-hidden="true" />
              <span>{SITE.name}</span>
            </Link>
            <p className="mt-3 text-sm text-muted-foreground">{SITE.description}</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">{t("categoriesHeading")}</h3>
            <ul className="mt-3 space-y-2">
              {LOAN_CATEGORIES.slice(0, 6).map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/loans/${category.slug}`}
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">{t("companyHeading")}</h3>
            <ul className="mt-3 space-y-2">
              {COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">{t("grievanceHeading")}</h3>
            <address className="mt-3 space-y-1 text-sm text-muted-foreground not-italic">
              <p>{GRIEVANCE_OFFICER.name}</p>
              <p>{GRIEVANCE_OFFICER.title}</p>
              <p>
                <a href={`mailto:${GRIEVANCE_OFFICER.email}`} className="hover:text-foreground">
                  {GRIEVANCE_OFFICER.email}
                </a>
              </p>
              <p>
                <a href={`tel:${GRIEVANCE_OFFICER.phone}`} className="hover:text-foreground">
                  {GRIEVANCE_OFFICER.phone}
                </a>
              </p>
            </address>
            <p className="mt-3 text-xs text-muted-foreground">
              {t.rich("rbiEscalation", {
                link: (chunks) => (
                  <a
                    href="https://cms.rbi.org.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-foreground"
                  >
                    {chunks}
                  </a>
                ),
              })}
            </p>
          </div>
        </div>

        <div className="mt-10 space-y-2 border-t border-border pt-6 text-xs text-muted-foreground">
          <p>{tLegal("footerDisclosure")}</p>
          <p>
            {tLegal("interestRateDisclaimer")} {tLegal("resultsDisclaimer")}
          </p>
          <p>{t("copyright", { year: new Date().getFullYear(), siteName: SITE.name })}</p>
        </div>
      </div>
    </footer>
  );
}
