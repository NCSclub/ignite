/*
 * COMPONENT: Sponsoring
 * OWNER: Fadi
 * PURPOSE: The section the navbar's "Sponsoring" link goes to: invites companies to sponsor Ignite
 *          and opens an email to the club. Add sponsor logos here once we have them.
 */
type SponsoringProps = {
  email: string;
};

export default function Sponsoring({ email }: SponsoringProps) {
  return (
    <section id="sponsoring" className="scroll-mt-24 px-5 py-20">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="display text-4xl text-white sm:text-5xl">
          <span className="text-ignite">Sponsor</span> Ignite
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-sm font-bold uppercase leading-relaxed text-white sm:text-base">
          Put your brand in front of <span className="text-ignite">+70 students</span> building the ideas of
          tomorrow. Support the event, meet the talent.
        </p>
        <a
          href={`mailto:${email}?subject=Sponsoring%20Ignite`}
          className="mt-8 inline-block rounded-full border border-[#6b1a10] bg-[#3a0f0a] px-10 py-3.5 text-sm font-bold uppercase tracking-wide text-[#ff4a1c] transition hover:bg-[#4d140c] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ignite"
        >
          Become a sponsor
        </a>
      </div>
    </section>
  );
}
