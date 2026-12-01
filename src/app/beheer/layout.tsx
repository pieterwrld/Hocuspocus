import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Beheer",
  robots: { index: false, follow: false },
};

/**
 * The panel floats above the storefront rather than editing the root layout:
 * a fixed, scrollable sheet covers the shop header, footer and cart drawer,
 * all of which sit below this z-index.
 */
export default function BeheerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-bone text-ink">
      {children}
    </div>
  );
}
