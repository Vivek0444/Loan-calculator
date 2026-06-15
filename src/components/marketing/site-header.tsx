"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Menu, MessageCircleQuestion, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LocaleSwitcher } from "@/components/marketing/locale-switcher";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LOAN_CATEGORIES, SITE } from "@/config/site";

export function SiteHeader() {
  const t = useTranslations("common");
  const tNav = useTranslations("nav");

  const SECONDARY_LINKS = [
    { href: "/calculators/emi-calculator", label: tNav("emiCalculator") },
    { href: "/#how-it-works", label: tNav("howItWorks") },
    { href: "/#faq", label: tNav("faq") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-heading text-lg font-bold">
          <ShieldCheck className="size-6 text-primary" aria-hidden="true" />
          <span>{SITE.name}</span>
        </Link>

        <nav className="hidden lg:block" aria-label="Main">
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger>{tNav("loanCategories")}</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[480px] grid-cols-2 gap-1 p-2">
                    {LOAN_CATEGORIES.map((category) => (
                      <li key={category.slug}>
                        <NavigationMenuLink
                          render={<Link href={`/loans/${category.slug}`} />}
                        >
                          <div>
                            <p className="font-medium text-foreground">{category.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {category.shortDescription}
                            </p>
                          </div>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
              {SECONDARY_LINKS.map((link) => (
                <NavigationMenuItem key={link.href}>
                  <NavigationMenuLink render={<Link href={link.href} />}>
                    {link.label}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <LocaleSwitcher />
          <Button variant="outline" render={<Link href="/advisor" />}>
            <MessageCircleQuestion />
            {t("talkToAdvisor")}
          </Button>
          <Button render={<Link href="/apply" />}>{t("checkEligibility")}</Button>
        </div>

        <Sheet>
          <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open menu" />}>
            <Menu />
          </SheetTrigger>
          <SheetContent side="right" className="w-full sm:max-w-sm">
            <SheetHeader>
              <SheetTitle>{SITE.name}</SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4" aria-label="Mobile">
              <div className="mt-2 mb-1">
                <LocaleSwitcher />
              </div>
              <p className="mt-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {tNav("loanCategories")}
              </p>
              {LOAN_CATEGORIES.map((category) => (
                <Link
                  key={category.slug}
                  href={`/loans/${category.slug}`}
                  className="rounded-md px-2 py-2 text-sm hover:bg-muted"
                >
                  {category.name}
                </Link>
              ))}
              <div className="my-2 h-px bg-border" />
              {SECONDARY_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-md px-2 py-2 text-sm hover:bg-muted"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto flex flex-col gap-2 p-4">
              <Button variant="outline" render={<Link href="/advisor" />}>
                <MessageCircleQuestion />
                {t("talkToAdvisor")}
              </Button>
              <Button render={<Link href="/apply" />}>{t("checkEligibility")}</Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
