import type { Metadata } from "next";
import { CartView } from "@/components/shop/CartView";

export const metadata: Metadata = {
  title: "Winkelwagen | HOODFASH",
  description:
    "Jouw selectie bij HOODFASH. 4 Halen = 3 Betalen, veilig betalen met iDEAL en binnen 2 werkdagen in huis.",
};

export default function CartPage() {
  return (
    <main>
      <CartView />
    </main>
  );
}
