/*
 * COMPONENT: Sponsoring
 * OWNER: Fadi
 * PURPOSE: The section the navbar's "Sponsoring" link goes to: invites companies to sponsor Ignite.
 *          One warm glass panel (same family as the registration form and the schedule) with the
 *          ember edge on top: the pitch on one side, the "Become a sponsor" button on the other.
 *          Above it: "Sponsored by" with the current sponsor's logo (public/nit-logo.png).
 */
import Image from "next/image";

type SponsoringProps = {
  email: string;
};


export default function Sponsoring({ email }: SponsoringProps) {
  return (
    <section id="sponsoring" className="relative scroll-mt-24 overflow-x-clip px-5 py-20 sm:py-28">
      {/* Current sponsor. The logo is a one-colour (off-white, transparent) version of the NIT logo,
          so it sits on the black page like the rest of the site. */}
      <div className="mx-auto mb-16 flex max-w-4xl flex-col items-center sm:mb-24">
        <p className="flex w-full items-center gap-5 text-sm font-bold uppercase tracking-wide text-white/55 sm:text-base">
          <span aria-hidden="true" className="h-px flex-1 bg-linear-to-r from-transparent to-white/15" />
          Sponsored by
          <span aria-hidden="true" className="h-px flex-1 bg-linear-to-l from-transparent to-white/15" />
        </p>
        <Image
          src="/nit-logo.png"
          alt="Numidia Institute of Technology"
          width={284}
          height={83}
          className="mt-8 h-16 w-auto opacity-90 sm:mt-10 sm:h-20"
        />
      </div>
      <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-white/[0.12] bg-[#120e0a]/80 px-6 py-10 shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)] sm:px-12 sm:py-14">
        {/* The ember edge along the top of the panel. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-[10%] top-0 h-px bg-(image:--ember) shadow-[0_0_14px_1px_rgba(255,80,30,0.45)]" />
        {/* A soft warm light behind the button side. */}
        <span aria-hidden="true" className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(255,90,30,0.16),transparent)]" />

        <div className="relative grid min-w-0 grid-cols-1 items-center gap-10 md:grid-cols-[1.2fr_1fr] md:gap-12">
          <div className="text-center md:text-left">
            <h2 className="display text-4xl text-white sm:text-5xl">
              Sponsor <span className="text-[#f5a83c]">Ignite</span>
            </h2>
            <p className="mt-5 text-sm font-bold uppercase leading-relaxed text-white/60 sm:text-base">
              Put your brand in front of <span className="text-white">70+ students</span> building the ideas of
              tomorrow. Support the event, meet the talent.
            </p>
          </div>

          <div className="flex min-w-0 flex-col items-center md:items-start">
            <a href={`mailto:${email}?subject=Sponsoring%20Ignite`} className="btn btn-primary w-full sm:w-auto">
              Become a sponsor
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
