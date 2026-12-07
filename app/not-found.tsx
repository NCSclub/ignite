/*
 * PAGE: Not found (app/not-found.tsx), shown for any URL that doesn't exist (e.g. /abc)
 * OWNER: Fadi (was Rayan) · BRANCH: fadi
 * PURPOSE: A friendly "page not found" message in the site's style, with a way back.
 */
import Link from "next/link";

export default function NotFound() {
  return (
    <section className="relative isolate flex flex-col items-center px-5 py-24 text-center sm:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-600/15 blur-[110px]"
      />
      <p className="bg-linear-to-b from-[#ffb36b] via-orange-500 to-[#b8340c] bg-clip-text text-8xl font-black leading-none text-transparent sm:text-9xl">
        404
      </p>
      <h1 className="mt-4 text-3xl font-black uppercase text-white sm:text-4xl">This page burned out</h1>
      <p className="mt-3 max-w-md text-neutral-400">The page you&apos;re looking for doesn&apos;t exist or was moved.</p>
      <div className="mt-8 flex flex-col gap-4 sm:flex-row">
        <Link
          href="/"
          className="rounded-full bg-linear-to-r from-orange-500 to-[#d9480f] px-10 py-4 font-black uppercase tracking-wide text-white shadow-[0_10px_40px_rgba(232,96,28,0.45)] hover:brightness-110"
        >
          Back to home
        </Link>
        <Link
          href="/register"
          className="rounded-full border border-orange-700 bg-[#2a1008]/70 px-10 py-4 font-bold uppercase tracking-wide text-orange-400 hover:bg-[#3a160b]"
        >
          Register
        </Link>
      </div>
    </section>
  );
}
