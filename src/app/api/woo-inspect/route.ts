import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Reads how the shop is configured, so decisions about it are made from
 * what WooCommerce actually says rather than from assumptions.
 *
 * Read-only: every call here is a GET. This container cannot reach the
 * shop at all, so the deployed app has to do the looking.
 *
 * Nothing secret leaves this route. Gateway settings routinely hold API
 * keys and merchant tokens, so values are withheld by default and only
 * released for fields that are plainly configuration — and never for a
 * field whose name suggests a credential.
 */

const BASE =
  process.env.WOO_SITE_URL?.replace(/\/$/, "") ?? "https://wp.hoodfash.com";

const SECRETISH =
  /key|secret|token|password|pass|auth|credential|client|merchant|signature|salt|hash|iban|webhook/i;

/** Values worth seeing: short, and not a credential by name. */
function safeValue(id: string, value: unknown): unknown {
  if (SECRETISH.test(id)) return "«verborgen»";
  if (typeof value === "boolean" || typeof value === "number") return value;
  if (typeof value === "string") {
    if (value.length > 200) return `«${value.length} tekens»`;
    // A long opaque string is a credential whatever it is called.
    if (/^[A-Za-z0-9_\-+/=.]{40,}$/.test(value)) return "«verborgen»";
    return value;
  }
  if (value === null || value === undefined) return value;
  return "«object»";
}

async function get(path: string): Promise<{ ok: boolean; data?: unknown; error?: string }> {
  const key = process.env.WOO_CONSUMER_KEY;
  const secret = process.env.WOO_CONSUMER_SECRET;
  if (!key || !secret) return { ok: false, error: "Geen sleutels ingesteld." };

  try {
    const res = await fetch(`${BASE}/wp-json/wc/v3${path}`, {
      headers: {
        Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`,
      },
      cache: "no-store",
    });
    const text = await res.text();
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}: ${text.slice(0, 200)}` };
    return { ok: true, data: text ? JSON.parse(text) : null };
  } catch (error) {
    return { ok: false, error: String(error).slice(0, 200) };
  }
}

interface RawGateway {
  id: string;
  title?: string;
  method_title?: string;
  enabled?: boolean;
  order?: unknown;
  settings?: Record<string, { id?: string; label?: string; type?: string; value?: unknown }>;
}

export async function GET() {
  const [gateways, advanced, status, orders, zones, customers] = await Promise.all([
    get("/payment_gateways"),
    get("/settings/advanced"),
    get("/system_status"),
    get("/orders?per_page=5&orderby=date&order=desc"),
    get("/shipping/zones"),
    get("/customers?per_page=1&role=customer"),
  ]);

  // --- what the shop really charges for delivery, per zone
  let shippingView: unknown = zones.ok ? [] : { error: zones.error };
  if (zones.ok) {
    const list = zones.data as { id: number; name: string }[];
    shippingView = await Promise.all(
      list.map(async (zone) => {
        const [methods, locations] = await Promise.all([
          get(`/shipping/zones/${zone.id}/methods`),
          get(`/shipping/zones/${zone.id}/locations`),
        ]);
        return {
          id: zone.id,
          name: zone.name,
          locations: locations.ok
            ? (locations.data as { code?: string }[]).map((l) => l.code)
            : locations.error,
          methods: methods.ok
            ? (methods.data as Record<string, unknown>[]).map((m) => ({
                id: m.method_id,
                title: m.title,
                enabled: m.enabled,
                settings: Object.fromEntries(
                  Object.entries(
                    (m.settings ?? {}) as Record<string, { value?: unknown }>
                  ).map(([k, f]) => [k, f?.value])
                ),
              }))
            : methods.error,
        };
      })
    );
  }

  // --- payment gateways, settings included but scrubbed
  const gatewayView = gateways.ok
    ? (gateways.data as RawGateway[]).map((g) => ({
        id: g.id,
        title: g.title,
        method_title: g.method_title,
        enabled: g.enabled,
        settings: Object.fromEntries(
          Object.entries(g.settings ?? {}).map(([k, f]) => [
            k,
            { label: f?.label, type: f?.type, value: safeValue(k, f?.value) },
          ])
        ),
      }))
    : { error: gateways.error };

  // --- which WordPress page is which
  const advancedView = advanced.ok
    ? Object.fromEntries(
        (advanced.data as { id: string; label?: string; value?: unknown }[])
          .filter((s) => /page_id|endpoint|force_ssl|_url/.test(s.id))
          .map((s) => [s.id, s.value])
      )
    : { error: advanced.error };

  // --- what is installed, and what WordPress thinks its own address is
  const sys = status.ok
    ? (status.data as {
        environment?: Record<string, unknown>;
        active_plugins?: { name?: string; version?: string; plugin?: string }[];
        settings?: Record<string, unknown>;
        pages?: unknown;
      })
    : null;

  const statusView = sys
    ? {
        home_url: sys.environment?.home_url,
        site_url: sys.environment?.site_url,
        wp_version: sys.environment?.wp_version,
        wc_version: sys.environment?.version,
        plugins: (sys.active_plugins ?? []).map(
          (p) => `${p.name ?? p.plugin} ${p.version ?? ""}`.trim()
        ),
        wc_pages: sys.pages,
      }
    : { error: status.error };

  // --- recent orders, stripped of everything personal
  const orderView = orders.ok
    ? (orders.data as Record<string, unknown>[]).map((o) => ({
        id: o.id,
        number: o.number,
        status: o.status,
        payment_method: o.payment_method,
        payment_method_title: o.payment_method_title,
        date_created: o.date_created,
        date_paid: o.date_paid,
        transaction_id: o.transaction_id ? "«aanwezig»" : null,
        total: o.total,
        created_via: o.created_via,
      }))
    : { error: orders.error };

  return NextResponse.json({
    shop: BASE,
    gateways: gatewayView,
    shipping: shippingView,
    // Only whether accounts are used at all — no customer is read.
    hasRegisteredCustomers: customers.ok
      ? (customers.data as unknown[]).length > 0
      : customers.error,
    advanced: advancedView,
    system: statusView,
    recentOrders: orderView,
  });
}
