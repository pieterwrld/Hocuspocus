"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDiagonal } from "@/components/Icons";

export interface BannerAction {
  label: string;
  href: string;
  variant?: "light" | "navy" | "outline";
}

interface EditorialBannerProps {
  image: string;
  eyebrow?: string;
  title: string;
  intro?: string;
  actions?: BannerAction[];
}

const rise = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
};

export function EditorialBanner({
  image,
  eyebrow,
  title,
  intro,
  actions = [],
}: EditorialBannerProps) {
  return (
    <section className="relative flex min-h-[clamp(380px,52vh,560px)] items-center overflow-hidden bg-navy-deep">
      <Image
        src={image}
        alt=""
        fill
        sizes="100vw"
        className="object-cover"
        unoptimized
      />
      {/* hero-scrim paints its gradient through ::after, so it needs a positioned host */}
      <div className="hero-scrim absolute inset-0" />

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        transition={{ staggerChildren: 0.12 }}
        className="relative z-10 mx-auto w-full max-w-[1600px]"
        style={{ paddingInline: "var(--gut)" }}
      >
        <div className="max-w-[min(680px,100%)]">
          {eyebrow && (
            <motion.p
              variants={rise}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="eyebrow mb-5 text-ink-invert/65"
            >
              {eyebrow}
            </motion.p>
          )}

          <motion.h2
            variants={rise}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="h-display text-[clamp(30px,4vw,56px)] text-ink-invert"
          >
            {title}
          </motion.h2>

          {intro && (
            <motion.p
              variants={rise}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 max-w-[48ch] text-[15px] text-ink-invert/75"
            >
              {intro}
            </motion.p>
          )}

          {actions.length > 0 && (
            <motion.div
              variants={rise}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:gap-4"
            >
              {actions.map((action) => (
                <Link
                  key={action.href + action.label}
                  href={action.href}
                  className={`pill pill-${action.variant ?? "light"} w-full sm:w-auto sm:min-w-[220px]`}
                >
                  {action.label}
                  <ArrowDiagonal className="h-2 w-2" />
                </Link>
              ))}
            </motion.div>
          )}
        </div>
      </motion.div>
    </section>
  );
}
