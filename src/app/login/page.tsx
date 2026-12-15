import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { checkDbHealth } from "@/lib/db";
import { getPreferredLanguage } from "@/lib/language";
import { Navbar } from "@/components/Navbar";
import { AuthForm } from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; service?: string }>;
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
          mode="login"
          initialLanguage={lang}
          initialReferralCode={params.ref || ""}
          initialServiceCode={params.service || ""}
        />
      </main>
    </div>
  );
}
