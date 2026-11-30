import Link from "next/link";
import { Section, SectionHeader } from "@/components/Section";
import { products } from "@/data/products";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function topBrands(limit: number) {
  const counts = new Map<string, number>();
  for (const product of products) {
    counts.set(product.brand, (counts.get(product.brand) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([brand, count]) => ({ brand, count }));
}

export function BrandStrip() {
  const brands = topBrands(14);

  return (
    <Section tone="ivory">
      <SectionHeader
        eyebrow="Merken"
        title="Shop op merk"
        align="center"
      />
      <ul className="flex flex-wrap justify-center gap-2.5 sm:gap-3">
        {brands.map(({ brand, count }) => (
          <li key={brand}>
            <Link
              href={`/collectie?merk=${slugify(brand)}`}
              className="group flex items-center gap-2.5 border border-line-strong px-4 py-3 transition-colors duration-500 hover:bg-navy hover:text-ink-invert sm:px-5"
            >
              <span className="text-[10.5px] uppercase tracking-[0.22em]">
                {brand}
              </span>
              <span className="tabular text-[10px] text-ink-muted transition-colors duration-500 group-hover:text-ink-invert/60">
                {count}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
