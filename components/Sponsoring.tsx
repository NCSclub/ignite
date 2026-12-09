/*
 * COMPONENT: Sponsoring
 * OWNER: Fadi
 * PURPOSE: The section the navbar's "Sponsoring" link goes to: invites companies to sponsor Ignite.
 *          One warm glass panel (same family as the registration form and the schedule) with the
 *          ember edge on top: the pitch on one side, the "Become a sponsor" button on the other.
 *          Add sponsor logos here once we have them.
 */
import FloatingShape from "@/components/FloatingShape";

type SponsoringProps = {
  email: string;
};

export default function Sponsoring({ email }: SponsoringProps) {
  return (
    <section id="sponsoring" className="relative scroll-mt-24 overflow-x-clip px-5 py-20 sm:py-28">
      {/* Grey glass bubbles bottom right, like the bottom of the design. */}
      <FloatingShape src="/shapes/bubbles.webp" depth={0.2} delay={5} rotate={-20} grey className="absolute -right-10 -bottom-6 w-28 sm:right-[3%] sm:w-40" />

      <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-white/[0.12] bg-[#120e0a]/80 px-6 py-10 shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md sm:px-12 sm:py-14">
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
