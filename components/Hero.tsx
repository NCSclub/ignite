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
      {/* Background from the design: black with a blurred gold → red glow (public/hero-glow.webp,
          blurred in advance so phones don't have to). It starts behind the navbar (-top-40) and
          fades out at the bottom into the dusty texture of the rest of the page. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 bottom-0 bg-black select-none [mask-image:linear-gradient(to_bottom,black_80%,transparent)]"
      >
        <Image src="/hero-glow.webp" alt="" fill priority sizes="100vw" className="object-cover object-center" />
        {/* Orange sparks rising slowly. */}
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
          <Link
            href={ctaHref}
            className="btn-shine w-full rounded-2xl border border-white/10 bg-linear-to-b from-[#2a1a10] to-[#1a100a] px-8 py-4 text-center text-sm font-bold uppercase tracking-wide text-[#e8321c] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_30px_rgba(0,0,0,0.5)] transition hover:from-[#3a2214] hover:to-[#22140c] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite sm:w-auto"
          >
            {ctaLabel}
          </Link>
          <Link
            href={secondaryHref}
            className="w-full rounded-2xl border border-white/10 bg-linear-to-b from-[#2a2218] to-[#18130d] px-8 py-4 text-center text-sm font-bold uppercase tracking-wide text-white/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_30px_rgba(0,0,0,0.5)] transition-colors duration-150 hover:text-white/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite sm:w-auto"
          >
            {secondaryLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
