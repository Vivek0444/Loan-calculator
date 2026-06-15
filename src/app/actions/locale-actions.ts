"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { LOCALE_COOKIE, locales } from "@/i18n/config";

const setLocaleSchema = z.enum(locales);

const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export async function setLocaleAction(locale: string): Promise<void> {
  const parsed = setLocaleSchema.safeParse(locale);
  if (!parsed.success) return;

  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE, parsed.data, {
    maxAge: LOCALE_COOKIE_MAX_AGE,
    sameSite: "lax",
    path: "/",
  });
}
