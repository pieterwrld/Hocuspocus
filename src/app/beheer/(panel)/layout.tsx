import { requireAuth } from "@/lib/admin-auth";
import { BeheerNav } from "../BeheerNav";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAuth();

  return (
    <>
      <BeheerNav />
      <main className="mx-auto w-full max-w-[1400px] px-5 py-8 md:px-8 md:py-12">
        {children}
      </main>
    </>
  );
}
