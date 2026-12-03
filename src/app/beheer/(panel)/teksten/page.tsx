import { getContent, hasBlobStore } from "@/lib/content";
import { TEXT_GROUPS } from "../../slots";
import { Notice, PageHead } from "../../ui";
import { TextGroupForm } from "./TextGroupForm";

export const dynamic = "force-dynamic";

export default async function TekstenPage() {
  const content = await getContent();

  return (
    <>
      <PageHead
        title="Teksten"
        intro="Alles wat je hier invult overschrijft de tekst op de site. Een leeg veld betekent dat de ingebouwde tekst blijft staan."
      />

      {!hasBlobStore() && (
        <div className="mb-6">
          <Notice tone="warn">
            Zonder gekoppelde opslag kun je wel kijken, maar niet opslaan.
          </Notice>
        </div>
      )}

      <div className="flex flex-col gap-5">
        {TEXT_GROUPS.map((group) => (
          <TextGroupForm key={group.id} group={group} values={content.texts} />
        ))}
      </div>
    </>
  );
}
