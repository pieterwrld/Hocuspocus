import { Section } from "@/components/Section";
import { WhatsAppIcon } from "@/components/Icons";
import { siteConfig } from "@/data/site";

const STATS = [
  { value: siteConfig.happyCustomers, label: "Leden" },
  { value: "10%", label: "Korting" },
  { value: "24/7", label: "Updates" },
];

export function WhatsAppCta() {
  return (
    <Section tone="forest" large>
      <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-20">
        <div className="flex flex-col gap-6">
          <p className="eyebrow text-camel-soft">✦ Exclusief voor leden</p>
          <h2 className="h-display text-[clamp(30px,4.6vw,56px)]">
            Blijf als eerste op de hoogte
          </h2>
          <p className="max-w-[48ch] text-[15px] leading-relaxed text-ink-invert/75">
            Ontvang exclusieve kortingen en updates over nieuwe collecties direct
            in je WhatsApp.
          </p>

          <p className="border-l-2 border-camel-soft pl-5 text-[14px] text-ink-invert">
            Meld je aan en pak 10% korting op je volgende aankoop.
          </p>

          <a
            href={siteConfig.whatsappChannel}
            target="_blank"
            rel="noopener noreferrer"
            className="pill pill-light self-start"
          >
            <WhatsAppIcon className="h-4 w-4" />
            Join de WhatsApp groep
          </a>
        </div>

        <dl className="grid grid-cols-3 border border-line-dark">
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              className={`flex flex-col items-center gap-2 px-3 py-8 text-center ${
                i > 0 ? "border-l border-line-dark" : ""
              }`}
            >
              <dt className="sr-only">{stat.label}</dt>
              <dd className="flex flex-col items-center gap-2">
                <span className="h-display text-[clamp(26px,3.6vw,42px)]">
                  {stat.value}
                </span>
                <span className="text-[9.5px] uppercase tracking-[0.26em] text-ink-invert/60">
                  {stat.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
