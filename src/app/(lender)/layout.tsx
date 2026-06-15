import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard, LogOut, Users } from "lucide-react";
import { staffSignOutAction } from "@/app/actions/auth-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SITE } from "@/config/site";
import { getStaffSession } from "@/lib/auth/session";

const NAV_LINKS = [
  { href: "/lender", label: "Overview", icon: LayoutDashboard },
  { href: "/lender/leads", label: "Matched leads", icon: Users },
];

export default async function LenderLayout({ children }: { children: React.ReactNode }) {
  const session = await getStaffSession();

  if (!session || session.role !== "lender" || !session.lenderId) {
    redirect("/sign-in");
  }

  return (
    <div className="flex min-h-screen flex-col bg-secondary/30 lg:flex-row">
      <aside className="flex flex-col border-b border-border bg-background px-4 py-4 lg:w-60 lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
        <Link href="/lender" className="mb-6 text-lg font-bold text-primary">
          {SITE.name}
        </Link>
        <nav className="flex flex-1 flex-row gap-1 lg:flex-col">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <link.icon className="size-4" />
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 space-y-3 border-t border-border pt-4">
          <div>
            <p className="text-sm font-medium text-foreground">{session.name}</p>
            <Badge variant="secondary" className="mt-1 capitalize">
              Lender portal
            </Badge>
          </div>
          <form action={staffSignOutAction}>
            <Button type="submit" variant="outline" size="sm" className="w-full">
              <LogOut className="size-3.5" />
              Sign out
            </Button>
          </form>
        </div>
      </aside>
      <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
