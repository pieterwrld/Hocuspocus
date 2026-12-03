"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { Section } from "@/components/Section";
import {
  ChatIcon,
  ReturnIcon,
  ShieldIcon,
  TruckIcon,
} from "@/components/Icons";

const EASE = [0.16, 1, 0.3, 1] as const;

type Tone = "bone" | "ivory" | "sand";

/** Cells sit on a hairline grid, so they repaint the section's own background. */
const CELL_BG: Record<Tone, string> = {
  bone: "bg-bone",
  ivory: "bg-ivory",
  sand: "bg-sand",
};

const VALUES = [
  {
    Icon: ShieldIcon,
    title: "Met de hand gecontroleerd",
    text: "Stuk voor stuk nagekeken op stof, stiksel en afwerking.",
  },
  {
    Icon: TruckIcon,
    title: "Binnen 2 werkdagen thuis",
    text: "Voor 17:00 besteld, dezelfde dag nog verzonden.",
  },
  {
    Icon: ReturnIcon,
    title: "14 dagen omruilgarantie",
    text: "Past het toch niet, dan ruil je het om voor de juiste maat.",
  },
  {
    Icon: ChatIcon,
    title: "Persoonlijk contact",
    text: "Een echt mens die meedenkt, direct via WhatsApp.",
  },
];

const rise = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

export function QualitySection({ tone = "ivory" }: { tone?: Tone }) {
  const clusterRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: clusterRef,
    offset: ["start end", "end start"],
  });

  // Percentages of each photo's own height, so the drift scales itself down
  // on a phone instead of needing a breakpoint.
  const driftUp = useTransform(scrollYProgress, [0, 1], ["7%", "-7%"]);
  const driftDown = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);

  return (
    <Section tone={tone}>
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
        {/* Photo cluster, first in the DOM so it leads on mobile */}
        <div
          ref={clusterRef}
          className="relative aspect-[5/6] w-full sm:aspect-[7/5] lg:aspect-[5/6]"
        >
          <motion.div
            style={{ y: reduced ? 0 : driftUp }}
            className={`absolute left-0 top-[6%] aspect-[3/4] w-[58%] overflow-hidden ${
              tone === "sand" ? "bg-linen" : "bg-sand"
            }`}
          >
            <Image
              src="https://d8j0ntlcm91z4.cloudfront.net/user_39WeBHpArgwqAA6KWPPrgy2ftwr/hf_20261201_213845_ac87aee9-f162-4b42-b209-6d9b223c9365.png"
              alt="Hoodie uit de collectie, gedragen"
              fill
              sizes="(min-width: 1024px) 26vw, 55vw"
              className="object-cover"
              unoptimized
            />
          </motion.div>

          <motion.div
            style={{ y: reduced ? 0 : driftDown }}
            className={`absolute bottom-[6%] right-0 aspect-[3/4] w-[52%] overflow-hidden ${
              tone === "sand" ? "bg-linen" : "bg-sand"
            }`}
          >
            <Image
              src="https://d8j0ntlcm91z4.cloudfront.net/user_39WeBHpArgwqAA6KWPPrgy2ftwr/hf_20261201_213845_4ab25ee8-f399-4b36-97a0-cbf686e740fd.png"
              alt="Trainingspak uit de collectie, gedragen"
              fill
              sizes="(min-width: 1024px) 24vw, 50vw"
              className="object-cover"
              unoptimized
            />

            <span className="absolute bottom-0 left-0 bg-navy px-3 py-2 text-[10px] uppercase tracking-[0.22em] text-ink-invert">
              Elk stuk nagekeken
            </span>
          </motion.div>
        </div>

        {/* Copy */}
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          transition={{ staggerChildren: 0.08 }}
          className="flex flex-col gap-6"
        >
          <motion.p
            variants={rise}
            transition={{ duration: 0.7, ease: EASE }}
            className="eyebrow"
          >
            Over ons
          </motion.p>

          <h2 className="h-display overflow-hidden text-[clamp(28px,4.4vw,52px)]">
            <motion.span
              variants={{ hidden: { y: "105%" }, show: { y: "0%" } }}
              transition={{ duration: 1, ease: EASE }}
              className="block"
            >
              Kwaliteit die je voelt
            </motion.span>
          </h2>

          <motion.p
            variants={rise}
            transition={{ duration: 0.7, ease: EASE }}
            className="max-w-[50ch] text-[15px] leading-relaxed text-ink-soft"
          >
            Elk stuk gaat door onze handen voordat het verstuurd wordt. Geen
            dropshipping, geen verrassingen. We selecteren op stof, afwerking en
            pasvorm, en wat die test niet haalt komt de collectie niet in.
          </motion.p>

          <motion.p
            variants={rise}
            transition={{ duration: 0.7, ease: EASE }}
            className="max-w-[50ch] text-[15px] leading-relaxed text-ink-soft"
          >
            Besteld voor 17:00, dan ligt het binnen twee werkdagen bij je op de
            mat. Past het niet, dan heb je veertien dagen om het terug te sturen.
            En er zit altijd iemand klaar op WhatsApp om mee te denken.
          </motion.p>

          <motion.div variants={rise} transition={{ duration: 0.7, ease: EASE }}>
            <Link href="/over-ons" className="pill pill-outline">
              Lees ons verhaal
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Values, as one block on a hairline grid */}
      <motion.ul
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        transition={{ staggerChildren: 0.07 }}
        className="mt-14 grid gap-px border border-line bg-[color:var(--color-line)] sm:grid-cols-2 lg:mt-20 lg:grid-cols-4"
      >
        {VALUES.map(({ Icon, title, text }) => (
          <motion.li
            key={title}
            variants={rise}
            transition={{ duration: 0.6, ease: EASE }}
            className={`flex flex-col gap-3 p-6 lg:p-7 ${CELL_BG[tone]}`}
          >
            <Icon className="h-6 w-6 text-camel" />
            <span className="text-[11px] uppercase leading-snug tracking-[0.2em]">
              {title}
            </span>
            <span className="text-[13.5px] leading-relaxed text-ink-soft">
              {text}
            </span>
          </motion.li>
        ))}
      </motion.ul>
    </Section>
  );
}
