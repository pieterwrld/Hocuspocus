import { redirect } from "next/navigation";
import { adminConfigured, isAuthed } from "@/lib/admin-auth";
import { LoginForm } from "./LoginForm";
import { Notice } from "../ui";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAuthed()) redirect("/beheer");
  const configured = adminConfigured();

  return (
    <div className="flex min-h-full items-center justify-center px-5 py-16">
      <div className="w-full max-w-[380px]">
        <div className="mb-7 text-center">
          <p className="eyebrow mb-2">Hoodfash</p>
          <h1 className="h-display text-[28px]">Beheer</h1>
        </div>

        <div className="border border-line bg-ivory p-6">
          {!configured && (
            <div className="mb-5">
              <Notice tone="warn">
                Er is nog geen wachtwoord ingesteld, dus inloggen is
                uitgeschakeld. Zet ADMIN_PASSWORD in de omgevingsvariabelen van
                het Vercel-project en deploy opnieuw.
              </Notice>
            </div>
          )}
          <LoginForm configured={configured} />
        </div>
      </div>
    </div>
  );
}
