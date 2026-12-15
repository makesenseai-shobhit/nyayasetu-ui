import { redirect } from "next/navigation";
import { PERSONA_META, type PersonaCode } from "@/config/brand";
import { getSessionUser } from "@/lib/auth";
import { checkDbHealth } from "@/lib/db";
import { getPreferredLanguage } from "@/lib/language";
import { Navbar } from "@/components/Navbar";
import { WorkspaceClient } from "@/components/WorkspaceClient";

export const dynamic = "force-dynamic";

const VALID_TABS = new Set(["workbench", "bitemporal", "flywheel", "credits", "trust"]);

export default async function WorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ persona?: string; tab?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const [params, dbHealth, lang] = await Promise.all([
    searchParams,
    checkDbHealth(),
    getPreferredLanguage(user),
  ]);

  const rawPersona = params.persona as PersonaCode | undefined;
  const initialPersona: PersonaCode =
    rawPersona && rawPersona in PERSONA_META ? rawPersona : user.personaCode;

  const initialTab = (
    params.tab && VALID_TABS.has(params.tab) ? params.tab : "workbench"
  ) as "workbench" | "bitemporal" | "flywheel" | "credits" | "trust";

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f4]">
      <Navbar
        user={user}
        initialLang={lang}
        dbConnected={dbHealth.connected && dbHealth.schemaReady}
        dbMode={dbHealth.mode}
      />
      <main className="flex-1">
        <WorkspaceClient
          initialUser={user}
          initialPersona={initialPersona}
          initialTab={initialTab}
          initialLang={lang}
        />
      </main>
    </div>
  );
}
