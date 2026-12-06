/*
 * COMPONENT: Hero
 * OWNER: Rayan
 * BRANCH: rayan   (your own branch: all your files go here)
 * PURPOSE: The big first section of the landing page: what, when, where, and a "Register Now" button.
 *
 * PROPS
 * - title:    the event name (big text).
 * - tagline:  one sentence under the title.
 * - dateText: the date, already written for humans (e.g. "Monday 15 March 2027").
 * - location: where the event happens.
 * - ctaHref:  where the button goes ("/register").
 * - ctaLabel: the button text ("Register Now").
 *
 * WHAT IT SHOULD DISPLAY
 * - A large title, the tagline, date + location, and one big, colourful "Register Now" button.
 * - It should fill most of the screen on a laptop and still look good on a phone.
 *
 * CONCEPTS YOU'LL PRACTISE: props, <Link>, Tailwind typography (text-5xl, font-bold),
 *                           spacing (p-, m-, gap-), centring, hover styles (hover:).
 *
 * DONE WHEN
 * - Clicking "Register Now" opens /register.
 * - Text is readable on a phone (no text running off the screen).
 *
 * HINTS
 * - Centre things with "flex flex-col items-center text-center".
 * - Button: "rounded-lg bg-orange-500 px-6 py-3 text-white hover:bg-orange-600".
 * - "min-h-[70vh]" makes the section at least 70% of the screen height.
 */
import Link from "next/link";

type HeroProps = {
  title: string;
  tagline: string;
  dateText: string;
  location: string;
  ctaHref: string;
  ctaLabel: string;
};

export default function Hero({ title, tagline, dateText, location, ctaHref, ctaLabel }: HeroProps) {
  // PLACEHOLDER: replace everything inside return (...) with the real hero.
  return (
    <section className="m-4 border-2 border-dashed border-orange-400 bg-orange-50 p-8 text-orange-900">
      <p className="text-sm font-bold">[Hero]</p>
      <h1 className="text-3xl font-bold">{title}</h1>
      <p>{tagline}</p>
      <p className="text-sm">
        {dateText} · {location}
      </p>
      <Link href={ctaHref} className="mt-4 inline-block rounded bg-orange-500 px-4 py-2 text-white">
        {ctaLabel}
      </Link>
    </section>
  );
}
