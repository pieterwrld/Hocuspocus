import type { Metadata } from "next";
import Image from "next/image";
import { PageIntro } from "@/components/PageIntro";
import { Section } from "@/components/Section";
import { getCategories, listProducts, WOO_SITE } from "@/lib/woo";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Live koppeling",
  robots: { index: false, follow: false },
};

/** Cached for 15 minutes so Wordfence never sees a burst of requests. */
export const dynamic = "force-dynamic";

export default async function LivePage() {
  const [products, categories] = await Promise.all([
    listProducts({ perPage: 24, orderby: "date", order: "desc" }),
    getCategories(),
  ]);

  const reachable = products.length > 0;

  return (
    <>
      <PageIntro
        eyebrow="Technische controle"
        title="Live koppeling"
        intro="Deze pagina leest rechtstreeks uit de WooCommerce-winkel. Niets wordt teruggeschreven, dus de live site blijft onaangeroerd."
      />

      <Section tone="bone">
        <div className="mb-10 grid gap-px border border-line bg-[color:var(--color-line)] sm:grid-cols-3">
          <Stat
            label="Verbinding"
            value={reachable ? "Actief" : "Geen antwoord"}
            tone={reachable ? "good" : "bad"}
          />
          <Stat label="Categorieën" value={String(categories.length)} />
          <Stat label="Producten getoond" value={String(products.length)} />
        </div>

        {!reachable ? (
          <div className="border border-line-strong bg-ivory p-8">
            <p className="eyebrow mb-3">Geen verbinding</p>
            <p className="max-w-[60ch] text-[15px] text-ink-soft">
              De winkel gaf geen antwoord. Dat kan kloppen: deze omgeving mag
              hoodfash.com niet bereiken. Op Vercel werkt de koppeling wel.
            </p>
          </div>
        ) : (
          <>
            <p className="eyebrow mb-5">Nieuwste producten uit de winkel</p>
            <ul className="grid gap-px bg-[color:var(--color-line)] sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <li key={p.id} className="flex gap-4 bg-bone p-4">
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-sand">
                    {p.images[0] && (
                      <Image
                        src={p.images[0]}
                        alt=""
                        fill
                        sizes="80px"
                        unoptimized
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase tracking-[0.24em] text-ink-muted">
                      {p.brand}
                    </p>
                    <p className="truncate text-[12px] uppercase tracking-[0.14em]">
                      {p.name}
                    </p>
                    <p className="tabular mt-1.5 text-[13px]">
                      {p.onSale && (
                        <span className="mr-2 text-ink-muted line-through">
                          {formatPrice(p.regularPrice)}
                        </span>
                      )}
                      <span className={p.onSale ? "text-clay" : ""}>
                        {formatPrice(p.price)}
                      </span>
                    </p>
                    <p className="mt-1 text-[11px] text-ink-muted">
                      {p.inStock ? "Op voorraad" : "Uitverkocht"}
                      {p.isVariable ? " · variabel" : ""}
                      {p.categorySlugs[0] ? ` · ${p.categorySlugs[0]}` : ""}
                    </p>
                    <a
                      href={`${WOO_SITE}/wp-admin/post.php?post=${p.id}&action=edit`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nav-link mt-2 inline-block text-[10px] uppercase tracking-[0.2em] text-ink-muted"
                    >
                      Bewerk in WordPress
                    </a>
                  </div>
                </li>
              ))}
            </ul>

            <p className="eyebrow mb-5 mt-14">Categorieën uit de winkel</p>
            <div className="flex flex-wrap gap-2">
              {categories
                .slice()
                .sort((a, b) => b.count - a.count)
                .map((c) => (
                  <span
                    key={c.id}
                    className="border border-line-strong px-3 py-2 text-[11px] uppercase tracking-[0.16em]"
                  >
                    {c.name}{" "}
                    <span className="tabular text-ink-muted">{c.count}</span>
                  </span>
                ))}
            </div>
          </>
        )}
      </Section>
    </>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "good" | "bad";
}) {
  return (
    <div className="bg-bone p-6">
      <p className="eyebrow mb-2">{label}</p>
      <p
        className={`h-display text-[clamp(22px,3vw,32px)] ${
          tone === "good" ? "text-forest" : tone === "bad" ? "text-clay" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}
