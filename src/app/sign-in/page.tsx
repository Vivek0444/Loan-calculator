import type { Metadata } from "next";
import { StaffSignInForm } from "@/components/auth/staff-sign-in-form";
import { SITE } from "@/config/site";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: `Staff Sign-in | ${SITE.name}`,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function SignInPage() {
  const admin = createAdminClient();
  const { data: lenders } = await admin
    .from("lenders")
    .select("id, name")
    .eq("active", true)
    .order("name");

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/30 px-4 py-12">
      <div className="w-full max-w-md">
        <StaffSignInForm lenders={lenders ?? []} />
      </div>
    </div>
  );
}
