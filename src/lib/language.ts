import { cookies } from "next/headers";
import { normalizeLanguage, type SupportedLangCode } from "@/config/i18n";

export const LANG_COOKIE_NAME = "nyayasetu_lang";

export async function getPreferredLanguage(
  user?: { preferredLanguage?: string } | null
): Promise<SupportedLangCode> {
  if (user?.preferredLanguage) {
    return normalizeLanguage(user.preferredLanguage);
  }
  const jar = await cookies();
  const raw = jar.get(LANG_COOKIE_NAME)?.value;
  return normalizeLanguage(raw);
}
