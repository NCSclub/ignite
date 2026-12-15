/*
 * COMPONENT: Hero
 * OWNER: Fadi · BRANCH: fadi   (was Rayan's task)
 * PURPOSE: The first thing visitors see, built like the club's design:
 *          logo, "Where ideas IGNITE innovation", the subtitle, the countdown, and 2 buttons.
 *
 * PROPS
 * - tagline:  "Where ideas ignite innovation" (the word "ignite" is shown in orange on its own line)
 * - subtitle: the small line under it
 * - ctaHref / ctaLabel: the main button ("Register Now")
 * - secondaryHref / secondaryLabel: the grey button ("View Schedule")
 * - children: what goes between the subtitle and the buttons (the countdown)
 */
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import Embers from "@/components/Embers";
import RegisterCta from "@/components/RegisterCta";

type HeroProps = {
  title: string;
  tagline: string;
  subtitle: string;
  ctaHref: string;
  ctaLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  children?: ReactNode;
};

/** "Where ideas ignite innovation" → "WHERE IDEAS" / "IGNITE INNOVATION", with IGNITE in gold. */
function Tagline({ text }: { text: string }) {
  const match = text.match(/^(.*?)\s*(ignite)\s*(.*)$/i);
  if (!match) return <>{text}</>;
  const [, before, word, after] = match;
  return (
    <>
      <span className="block">{before}</span>
      <span className="block">
        <span className="text-[#f5a83c]">{word}</span> {after}
      </span>
    </>
  );
}

export default function Hero({
  title,
  tagline,
  subtitle,
  ctaHref,
  ctaLabel,
  secondaryHref = "/#schedule",
  secondaryLabel = "View Schedule",
  children,
}: HeroProps) {
  return (
    <section className="relative overflow-x-clip px-5 pt-10 pb-20 sm:pt-12 sm:pb-28">
      {/* The design's hero gradient: gold on the left → red on the right (".glow-hero" in app/globals.css). */}
      <div aria-hidden="true" className="sec-glow glow-hero -top-40" />
      {/* Little flames rising slowly. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-40 bottom-0 [mask-image:linear-gradient(to_bottom,black_80%,transparent)]">
        <Embers className="absolute inset-0 h-full w-full" />
      </div>

      <div className="relative mx-auto flex max-w-5xl flex-col items-center text-center">
        {/* "flame": the logo's glow breathes slowly. */}
        <div className="flame">
        <Image
          src="/ignite-logo.svg"
          alt={title}
          width={148}
          height={73}
          priority
          style={{ animationDelay: "0ms" }}
          className="enter h-auto w-52 sm:w-64"
        />
        </div>

        <h1 style={{ animationDelay: "120ms" }} className="enter display mt-8 text-5xl text-white sm:mt-10 sm:text-7xl">
          <Tagline text={tagline} />
        </h1>

        <p style={{ animationDelay: "220ms" }} className="enter mt-5 text-xs font-bold uppercase tracking-wide text-white sm:text-sm">{subtitle}</p>

        {children && <div style={{ animationDelay: "320ms" }} className="enter mt-8 w-full sm:mt-10">{children}</div>}

        <div style={{ animationDelay: "420ms" }} className="enter mt-8 flex w-full max-w-sm flex-col items-center justify-center gap-3 sm:mt-10 sm:w-auto sm:max-w-none sm:flex-row sm:gap-20">
          <RegisterCta
            href={ctaHref}
            label={ctaLabel}
            className="btn btn-primary w-full sm:w-auto"
          />
          <Link
            href={secondaryHref}
            className="btn btn-secondary w-full sm:w-auto"
          >
            {secondaryLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
