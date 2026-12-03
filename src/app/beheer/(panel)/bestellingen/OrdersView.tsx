"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { Card, Notice, inputClass } from "@/app/beheer/ui";
import {
  changeOrderStatus,
  loadOrderNotes,
  loadOrderTally,
  loadOrders,
  writeOrderNote,
} from "@/app/beheer/actions";
import type { OrderNote, OrderRow, OrderTally } from "./types";

/**
 * Every order since the first of November, and what to do with one.
 *
 * Read straight from WooCommerce on each view rather than kept here, so
 * this screen and wp-admin can never disagree about what came in. Built
 * as cards instead of a table: a table of ten columns is unreadable on
 * the phone this is mostly opened on, and an order is read one at a
 * time anyway.
 */

const STATUS: Record<string, string> = {
  pending: "Wacht op betaling",
  processing: "Betaald",
  "on-hold": "In wacht",
  completed: "Afgerond",
  cancelled: "Geannuleerd",
  refunded: "Terugbetaald",
  failed: "Mislukt",
};

/** Clay for anything that needs a person, forest for anything settled. */
const TONE: Record<string, string> = {
  pending: "border-camel text-camel",
  "on-hold": "border-camel text-camel",
  processing: "border-forest/50 text-forest",
  completed: "border-forest/50 text-forest",
  cancelled: "border-line-strong text-ink-muted",
  refunded: "border-line-strong text-ink-muted",
  failed: "border-clay/50 text-clay",
};

const euro = (value: string | number) =>
  `€ ${Number(value || 0).toFixed(2).replace(".", ",")}`;

const when = (iso: string) =>
  iso
    ? new Intl.DateTimeFormat("nl-NL", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(iso))
    : "";

function Chip({ status }: { status: string }) {
  return (
    <span
      className={`font-condensed shrink-0 border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.1em] ${
        TONE[status] ?? "border-line-strong text-ink-soft"
      }`}
    >
      {STATUS[status] ?? status}
    </span>
  );
}

export function OrdersView({ from }: { from: string }) {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [tally, setTally] = useState<OrderTally | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);

  /**
   * What is on screen, stamped with the selection it belongs to.
   *
   * Keeping the stamp rather than a separate "loading" flag means no
   * state is touched before the shop has answered, and a slow earlier
   * page can never paint over a newer one.
   */
  const key = `${from}|${page}|${status}`;
  const [shown, setShown] = useState<{
    key: string;
    orders: OrderRow[];
    total: number;
    pages: number;
  } | null>(null);

  const loading = shown === null || shown.key !== key;
  const rows = shown?.key === key ? shown.orders : [];
  const total = shown?.key === key ? shown.total : 0;
  const pages = shown?.key === key ? shown.pages : 1;

  const fetchPage = useCallback(async () => {
    const res = await loadOrders(from, page, status);
    if (res.error) {
      setError(res.error);
      setShown({ key, orders: [], total: 0, pages: 1 });
      return;
    }
    setError(null);
    setShown({
      key,
      orders: res.data?.orders ?? [],
      total: res.data?.total ?? 0,
      pages: res.data?.pages ?? 1,
    });
  }, [from, page, status, key]);

  useEffect(() => {
    // Reading the shop is exactly the "synchronise with an external
    // system" this rule is written for, and nothing is set before that
    // read resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state lands after an await
    void fetchPage();
  }, [fetchPage]);

  useEffect(() => {
    let alive = true;
    void loadOrderTally(from).then((res) => {
      if (alive && res.data) setTally(res.data);
    });
    return () => {
      alive = false;
    };
  }, [from]);

  return (
    <div className="flex flex-col gap-5">
      <Card title="Sinds 1 november">
        {tally ? (
          <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
            <span>
              <span className="tabular block text-[26px] font-bold leading-none">
                {tally.total}
              </span>
              <span className="text-[12px] uppercase tracking-[0.16em] text-ink-soft">
                bestellingen
              </span>
            </span>
            <span>
              <span className="tabular block text-[26px] font-bold leading-none">
                {euro(tally.revenue)}
              </span>
              <span className="text-[12px] uppercase tracking-[0.16em] text-ink-soft">
                omzet volgens WooCommerce
              </span>
            </span>
            {tally.byStatus.length > 0 && (
              <span>
                <span className="flex flex-wrap items-center gap-1.5">
                  {tally.byStatus.map((s) => (
                    <span key={s.status} className="flex items-center gap-1.5">
                      <Chip status={s.status} />
                      <span className="tabular text-[13px] text-ink-soft">
                        {s.count}
                      </span>
                    </span>
                  ))}
                </span>
                <span className="mt-1 block text-[12px] uppercase tracking-[0.16em] text-ink-soft">
                  wacht op jou
                </span>
              </span>
            )}
          </div>
        ) : (
          <p className="text-[13px] text-ink-soft">Tellen…</p>
        )}
      </Card>

      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-[12px] uppercase tracking-[0.16em] text-ink-soft">
            Status
          </span>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
              setOpenId(null);
            }}
            className={`${inputClass} w-56 cursor-pointer`}
          >
            <option value="">Alles</option>
            {Object.entries(STATUS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <p className="pb-3 text-[13px] text-ink-soft">
          {loading ? "Ophalen…" : `${total} in deze selectie`}
        </p>
      </div>

      {error && <Notice tone="warn">{error}</Notice>}

      <div className="flex flex-col gap-2">
        {rows.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            open={openId === order.id}
            onToggle={() => setOpenId(openId === order.id ? null : order.id)}
            onChanged={() => void fetchPage()}
          />
        ))}
        {!loading && rows.length === 0 && !error && (
          <Notice>Geen bestellingen in deze selectie.</Notice>
        )}
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
          <button
            type="button"
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              setOpenId(null);
            }}
            disabled={page <= 1 || loading}
            className="pill disabled:opacity-40"
          >
            Vorige
          </button>
          <span className="tabular text-[13px] text-ink-soft">
            {page} / {pages}
          </span>
          <button
            type="button"
            onClick={() => {
              setPage((p) => Math.min(pages, p + 1));
              setOpenId(null);
            }}
            disabled={page >= pages || loading}
            className="pill disabled:opacity-40"
          >
            Volgende
          </button>
        </div>
      )}
    </div>
  );
}

function OrderCard({
  order,
  open,
  onToggle,
  onChanged,
}: {
  order: OrderRow;
  open: boolean;
  onToggle: () => void;
  onChanged: () => void;
}) {
  const [notes, setNotes] = useState<OrderNote[] | null>(null);
  const [notesError, setNotesError] = useState<string | null>(null);
  const [state, setState] = useState<{ ok?: boolean; error?: string; message?: string } | null>(null);
  const [draft, setDraft] = useState("");
  const [toCustomer, setToCustomer] = useState(false);
  const [pending, start] = useTransition();

  const readNotes = useCallback(async () => {
    const res = await loadOrderNotes(order.id);
    if (res.error) {
      setNotesError(res.error);
      return;
    }
    setNotesError(null);
    setNotes(res.data ?? []);
  }, [order.id]);

  const handleToggle = () => {
    const opening = !open;
    onToggle();
    if (opening && notes === null) void readNotes();
  };

  const move = (next: string) =>
    start(async () => {
      setState(await changeOrderStatus(order.id, next));
      await readNotes();
      onChanged();
    });

  const note = () =>
    start(async () => {
      setState(await writeOrderNote(order.id, draft, toCustomer));
      setDraft("");
      await readNotes();
    });

  const waUrl = order.phone
    ? `https://wa.me/${order.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
        `Hoi ${order.customer.split(" ")[0] || ""}, over je bestelling #${order.number}:`
      )}`
    : "";

  return (
    <section className="border border-line bg-ivory">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        className="flex w-full flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3 text-left transition-colors hover:bg-sand/40"
      >
        <span className="tabular shrink-0 text-[13px] font-bold">
          #{order.number}
        </span>
        <span className="min-w-0 flex-1 truncate text-[14px]">
          {order.customer || "Zonder naam"}
        </span>
        <span className="tabular shrink-0 text-[14px] font-semibold">
          {euro(order.total)}
        </span>
        <span className="flex w-full items-center gap-2 sm:w-auto">
          <Chip status={order.status} />
          <span className="text-[12px] text-ink-soft">{when(order.createdAt)}</span>
          {order.createdVia === "store-api" && (
            <span className="font-condensed border border-navy/30 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-navy">
              Nieuwe winkel
            </span>
          )}
        </span>
      </button>

      {open && (
        <div className="flex flex-col gap-5 border-t border-line px-4 py-5">
          {/* ---- What was bought ---- */}
          <div>
            <p className="mb-2 text-[12px] uppercase tracking-[0.16em] text-ink-soft">
              Artikelen
            </p>
            <div className="flex flex-col gap-1.5">
              {order.items.map((item, i) => (
                <div
                  key={`${item.name}-${i}`}
                  className="flex flex-wrap items-baseline gap-x-3 border-b border-line pb-1.5 text-[13.5px] last:border-0"
                >
                  <span className="tabular shrink-0 text-ink-soft">
                    {item.quantity}×
                  </span>
                  <span className="min-w-0 flex-1">{item.name}</span>
                  {item.variant && (
                    <span className="font-condensed shrink-0 text-[11.5px] uppercase tracking-[0.1em] text-ink-soft">
                      {item.variant}
                    </span>
                  )}
                  <span className="tabular shrink-0">{euro(item.total)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-col gap-1 text-[13px]">
              {Number(order.discountTotal) > 0 && (
                <span className="flex justify-between text-forest">
                  <span>Korting</span>
                  <span className="tabular">−{euro(order.discountTotal)}</span>
                </span>
              )}
              <span className="flex justify-between text-ink-soft">
                <span>Verzending</span>
                <span className="tabular">
                  {Number(order.shippingTotal) > 0
                    ? euro(order.shippingTotal)
                    : "Gratis"}
                </span>
              </span>
              <span className="flex justify-between text-[15px] font-bold">
                <span>Totaal</span>
                <span className="tabular">{euro(order.total)}</span>
              </span>
            </div>
          </div>

          {/* ---- Who, and how to reach them ---- */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-[12px] uppercase tracking-[0.16em] text-ink-soft">
                Klant
              </p>
              <p className="text-[13.5px] leading-relaxed">
                {order.customer}
                <br />
                {order.address}
                <br />
                {order.postcode} {order.city}
                {order.country && order.country !== "NL" ? `, ${order.country}` : ""}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {order.email && (
                  <a href={`mailto:${order.email}`} className="pill py-1.5 text-[11.5px]">
                    Mail
                  </a>
                )}
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pill py-1.5 text-[11.5px]"
                  >
                    WhatsApp
                  </a>
                )}
                {order.phone && (
                  <a href={`tel:${order.phone}`} className="pill py-1.5 text-[11.5px]">
                    Bellen
                  </a>
                )}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[12px] uppercase tracking-[0.16em] text-ink-soft">
                Betaling
              </p>
              <dl className="flex flex-col gap-1 text-[13.5px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Methode</dt>
                  <dd className="text-right">{order.paymentTitle || "—"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Betaald op</dt>
                  <dd className="tabular text-right">
                    {order.paidAt ? when(order.paidAt) : "nog niet"}
                  </dd>
                </div>
                {order.transactionId && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-soft">Transactie</dt>
                    <dd className="break-all text-right text-[12px]">
                      {order.transactionId}
                    </dd>
                  </div>
                )}
              </dl>
              {order.note && (
                <p className="mt-3 border-l-2 border-camel pl-3 text-[13px] text-ink-soft">
                  “{order.note}”
                </p>
              )}
            </div>
          </div>

          {/* ---- Moving it along ---- */}
          <div>
            <p className="mb-2 text-[12px] uppercase tracking-[0.16em] text-ink-soft">
              Status wijzigen
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(STATUS)
                .filter(([key]) => key !== order.status)
                .map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => move(key)}
                    disabled={pending}
                    className="pill py-1.5 text-[11.5px] disabled:opacity-40"
                  >
                    {label}
                  </button>
                ))}
            </div>
            {["pending", "on-hold"].includes(order.status) && (
              <p className="mt-2 text-[12.5px] text-ink-soft">
                Op “Betaald” zetten is wat WooCommerce vertelt dat het geld binnen
                is. Op dat moment schrijft hij de voorraad af.
              </p>
            )}
          </div>

          <Result state={state} />

          {/* ---- The log ---- */}
          <div className="border-t border-line pt-4">
            <p className="mb-2 text-[12px] uppercase tracking-[0.16em] text-ink-soft">
              Log en notities
            </p>
            {notesError && <Notice tone="warn">{notesError}</Notice>}
            {notes === null && !notesError && (
              <p className="text-[13px] text-ink-soft">Ophalen…</p>
            )}
            {notes?.length === 0 && (
              <p className="text-[13px] text-ink-soft">Nog niets vastgelegd.</p>
            )}
            <div className="flex flex-col gap-2">
              {notes?.map((n) => (
                <div
                  key={n.id}
                  className={`border-l-2 pl-3 text-[13px] ${
                    n.toCustomer ? "border-navy" : "border-line-strong"
                  }`}
                >
                  <p className="leading-relaxed">{n.content}</p>
                  <p className="mt-0.5 text-[11.5px] text-ink-soft">
                    {when(n.date)}
                    {n.bySystem ? " · systeem" : ` · ${n.author}`}
                    {n.toCustomer ? " · gemaild naar de klant" : ""}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={2}
                placeholder="Notitie bij deze bestelling"
                className={inputClass}
              />
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-[13px]">
                  <input
                    type="checkbox"
                    checked={toCustomer}
                    onChange={(e) => setToCustomer(e.target.checked)}
                  />
                  Mail dit naar de klant
                </label>
                <button
                  type="button"
                  onClick={note}
                  disabled={pending || !draft.trim()}
                  className="pill disabled:opacity-40"
                >
                  Notitie opslaan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Result({
  state,
}: {
  state: { ok?: boolean; error?: string; message?: string } | null;
}) {
  if (!state) return null;
  if (state.error) return <Notice tone="warn">{state.error}</Notice>;
  if (state.message) return <Notice tone="ok">{state.message}</Notice>;
  return null;
}
