/**
 * The shapes the editor needs on the client.
 *
 * `wooAdmin` is server-only, so importing its types into a client
 * component would drag the module itself along. These mirror it.
 */
export type {
  EditableProduct,
  ShopSearchRow,
  WooCategory,
} from "@/lib/wooAdmin";
