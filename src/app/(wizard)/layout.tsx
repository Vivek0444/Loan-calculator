import Link from "next/link";
import { Shield } from "lucide-react";
import { SITE } from "@/config/site";

export default function WizardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-lg font-bold text-primary">
            {SITE.name}
          </Link>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Shield className="size-3.5" />
            Your data is encrypted and never shared without consent
          </div>
        </div>
      </header>
      <main className="flex-1 bg-secondary/30">{children}</main>
    </>
  );
}
