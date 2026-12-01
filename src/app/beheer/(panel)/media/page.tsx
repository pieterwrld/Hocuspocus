import { getContent, hasBlobStore } from "@/lib/content";
import { IMAGE_GROUPS } from "../../slots";
import { Notice, PageHead } from "../../ui";
import { ImageSlotRow } from "./ImageSlotRow";

export const dynamic = "force-dynamic";

export default async function MediaPage() {
  const content = await getContent();

  return (
    <>
      <PageHead
        title="Foto's"
        intro="Vervang een beeld door er een te uploaden. Met Standaard zet je het terug naar de foto die in de site zit. Maximaal 8 MB per bestand."
      />

      {!hasBlobStore() && (
        <div className="mb-6">
          <Notice tone="warn">
            Uploaden werkt pas als de Blob-opslag aan deze omgeving hangt.
          </Notice>
        </div>
      )}

      <div className="flex flex-col gap-5">
        {IMAGE_GROUPS.map((group) => (
          <section key={group.id} className="border border-line bg-ivory">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-[12px] uppercase tracking-[0.2em]">
                {group.title}
              </h2>
              {group.description && (
                <p className="mt-1.5 text-[13px] text-ink-soft">
                  {group.description}
                </p>
              )}
            </div>
            <div>
              {group.slots.map((slot) => (
                <ImageSlotRow
                  key={slot.id}
                  slot={slot}
                  current={content.images[slot.id]}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
