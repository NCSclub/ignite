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

/** "Where ideas ignite innovation" → "WHERE IDEAS" / "IGNITE INNOVATION", with IGNITE in orange. */
function Tagline({ text }: { text: string }) {
  const match = text.match(/^(.*?)\s*(ignite)\s*(.*)$/i);
  if (!match) return <>{text}</>;
  const [, before, word, after] = match;
  return (
    <>
      <span className="block">{before}</span>
      <span className="block">
        <span className="text-ignite">{word}</span> {after}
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
    <section className="relative overflow-x-clip px-5 pt-16 pb-20 sm:pt-24 sm:pb-28">
      {/* Decorative glass ribbons from the design (public/hero-ribbon.webp), cut by the screen edges.
          Same picture twice: as-is on the right, mirrored on the left. They float very slowly. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none">
        {/* Orange sparks rising slowly behind everything. */}
        <Embers className="absolute inset-0 h-full w-full" />
        <Image
          src="/hero-ribbon.webp"
          alt=""
          width={451}
          height={642}
          sizes="(min-width: 1024px) 260px, (min-width: 640px) 190px, 100px"
          loading="eager"
          className="float absolute top-[1%] -right-8 w-[100px] opacity-45 sm:top-[6%] sm:right-0 sm:w-[190px] sm:opacity-90 lg:w-[260px]"
        />
        <Image
          src="/hero-ribbon.webp"
          alt=""
          width={451}
          height={642}
          sizes="(min-width: 1024px) 260px, (min-width: 640px) 190px, 100px"
          style={{ animationDelay: "-3s" }}
          loading="eager"
          className="float absolute top-[36%] -left-10 w-[100px] -scale-x-100 rotate-[18deg] opacity-45 sm:top-[40%] sm:left-0 sm:w-[150px] sm:opacity-90 lg:top-[48%] lg:w-[260px]"
        />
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
          className="enter h-auto w-56 sm:w-72"
        />
        </div>

        <h1 style={{ animationDelay: "120ms" }} className="enter display mt-14 text-5xl text-white sm:mt-16 sm:text-7xl">
          <Tagline text={tagline} />
        </h1>

        <p style={{ animationDelay: "220ms" }} className="enter mt-6 text-xs font-bold uppercase tracking-wide text-white sm:text-sm">{subtitle}</p>

        {children && <div style={{ animationDelay: "320ms" }} className="enter mt-12 w-full sm:mt-14">{children}</div>}

        <div style={{ animationDelay: "420ms" }} className="enter mt-10 flex w-full max-w-sm flex-col items-center justify-center gap-3 sm:mt-12 sm:w-auto sm:max-w-none sm:flex-row sm:gap-5">
          <Link
            href={ctaHref}
            className="btn-shine w-full rounded-full border border-[#6b1a10] bg-[#3a0f0a] px-10 py-3.5 text-sm font-bold uppercase tracking-wide text-[#ff4a1c] shadow-[0_0_30px_rgba(232,60,28,0.15)] transition hover:bg-[#4d140c] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite sm:w-auto"
          >
            {ctaLabel}
          </Link>
          <Link
            href={secondaryHref}
            className="w-full rounded-full border border-white/20 px-10 py-3.5 text-center text-sm font-bold uppercase tracking-wide text-white transition-colors duration-150 hover:border-white/45 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite sm:w-auto"
          >
            {secondaryLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
