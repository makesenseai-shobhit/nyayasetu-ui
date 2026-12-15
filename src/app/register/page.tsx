import { redirect } from "next/navigation";
import { type PersonaCode, PERSONA_META } from "@/config/brand";
import { getSessionUser } from "@/lib/auth";
import { checkDbHealth } from "@/lib/db";
import { getPreferredLanguage } from "@/lib/language";
import { Navbar } from "@/components/Navbar";
import { AuthForm } from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; persona?: string; service?: string }>;
}) {
  const user = await getSessionUser();
  if (user) {
    redirect("/workspace");
  }

  const [params, dbHealth, lang] = await Promise.all([
    searchParams,
    checkDbHealth(),
    getPreferredLanguage(null),
  ]);
  const rawPersona = params.persona as PersonaCode | undefined;
  const initialPersona: PersonaCode =
    rawPersona && rawPersona in PERSONA_META ? rawPersona : "CITIZEN";

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f4]">
      <Navbar
        user={null}
        initialLang={lang}
        dbConnected={dbHealth.connected && dbHealth.schemaReady}
        dbMode={dbHealth.mode}
      />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <AuthForm
          mode="register"
          initialPersona={initialPersona}
          initialLanguage={lang}
          initialReferralCode={params.ref || ""}
          initialServiceCode={params.service || ""}
        />
      </main>
    </div>
  );
}
