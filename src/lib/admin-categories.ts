import { navigation, type NavItem } from "@/data/site";

/**
 * The categories the admin panel can order, derived from the navigation
 * itself rather than listed again here.
 *
 * Writing the list twice is how the panel and the menu drift apart: a
 * category added to the nav would quietly become unorderable. Reading
 * the nav means they cannot disagree.
 */

export interface AdminCategory {
  /** The collection slug, as the storefront route uses it. */
  slug: string;
  label: string;
  /** The heading it sits under, matching the nav's top level. */
  group: string;
  /** A sub-category of another category, e.g. Truien under Truien & Hoodies. */
  nested?: boolean;
}

const slugFromHref = (href: string) =>
  href.replace(/^\/collectie\/?/, "").replace(/\/$/, "");

/** The merchandising collections, which are not in the nav as a group. */
const MERCH: AdminCategory[] = [
  { slug: "", label: "Alle producten", group: "Hele winkel" },
  { slug: "nieuw", label: "Nieuw", group: "Hele winkel" },
  { slug: "best-verkocht", label: "Bestsellers", group: "Hele winkel" },
  { slug: "80-sale", label: "-80% Sale", group: "Hele winkel" },
];

export function adminCategories(): AdminCategory[] {
  const out: AdminCategory[] = [...MERCH];
  const seen = new Set(out.map((c) => c.slug));

  const add = (entry: AdminCategory) => {
    if (!entry.slug || seen.has(entry.slug)) return;
    seen.add(entry.slug);
    out.push(entry);
  };

  for (const item of navigation as NavItem[]) {
    const topSlug = slugFromHref(item.href);
    // "Nieuw" and the sale sit in the nav's top row but belong above.
    if (!item.children) {
      add({ slug: topSlug, label: item.label, group: "Overig" });
      continue;
    }

    add({ slug: topSlug, label: `${item.label} (alles)`, group: item.label });

    for (const child of item.children) {
      add({
        slug: slugFromHref(child.href),
        label: child.label,
        group: item.label,
      });
      for (const grand of child.children ?? []) {
        add({
          slug: slugFromHref(grand.href),
          label: grand.label,
          group: item.label,
          nested: true,
        });
      }
    }
  }

  return out;
}

/** The same list, grouped for a sidebar, keeping the nav's own order. */
export function groupedAdminCategories(): { group: string; items: AdminCategory[] }[] {
  const groups: { group: string; items: AdminCategory[] }[] = [];
  for (const category of adminCategories()) {
    const existing = groups.find((g) => g.group === category.group);
    if (existing) existing.items.push(category);
    else groups.push({ group: category.group, items: [category] });
  }
  return groups;
}
