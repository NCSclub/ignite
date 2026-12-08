/*
 * COMPONENT: Sponsoring
 * OWNER: Fadi
 * PURPOSE: The section the navbar's "Sponsoring" link goes to: invites companies to sponsor Ignite
 *          and opens an email to the club. Add sponsor logos here once we have them.
 */
import FloatingShape from "@/components/FloatingShape";

type SponsoringProps = {
  email: string;
};

export default function Sponsoring({ email }: SponsoringProps) {
  return (
    <section id="sponsoring" className="relative scroll-mt-24 overflow-x-clip px-5 py-20">
      {/* Grey glass bubbles bottom right, like the bottom of the design. */}
      <FloatingShape src="/shapes/bubbles.webp" depth={0.2} delay={5} rotate={-20} grey className="absolute -right-10 -bottom-6 w-28 sm:right-[3%] sm:w-40" />
      <div className="relative mx-auto max-w-3xl text-center">
        <h2 className="display text-4xl text-white sm:text-5xl">
          <span className="text-ignite">Sponsor</span> Ignite
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-sm font-bold uppercase leading-relaxed text-white sm:text-base">
          Put your brand in front of <span className="text-ignite">+70 students</span> building the ideas of
          tomorrow. Support the event, meet the talent.
        </p>
        <a
          href={`mailto:${email}?subject=Sponsoring%20Ignite`}
          className="btn-shine mt-8 inline-flex min-h-14 items-center justify-center rounded-full border border-ignite bg-ignite/10 px-10 text-sm font-bold uppercase tracking-wider text-ignite transition-colors duration-150 hover:bg-ignite hover:text-[#0b0b0b] active:bg-[#cf5415] active:text-[#0b0b0b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite sm:text-base"
        >
          Become a sponsor
        </a>
      </div>
    </section>
  );
}
