/*
 * PAGE: Not found (app/not-found.tsx), shown for any URL that doesn't exist (e.g. /abc)
 * OWNER: Rayan
 * BRANCH: rayan   (your own branch: all your files go here)
 * PURPOSE: A friendly "page not found" message with a way back home, instead of the default error.
 *
 * PROPS
 * - None. Next.js shows this page by itself.
 *
 * WHAT IT SHOULD DISPLAY
 * - "404", one friendly sentence, and a button back to the home page.
 *
 * CONCEPTS YOU'LL PRACTISE: Next.js special files, <Link>.
 *
 * DONE WHEN
 * - Opening /anything-wrong shows this page inside the Navbar + Footer.
 *
 * HINTS
 * - Reuse the same button style as the Hero so the site feels consistent.
 */
import Link from "next/link";

export default function NotFound() {
  // PLACEHOLDER: style this page.
  return (
    <section className="m-4 border-2 border-dashed border-gray-400 p-8">
      <p className="text-sm font-bold">[Not found]</p>
      <h1 className="text-3xl font-bold">404</h1>
      <p>This page does not exist.</p>
      <Link href="/" className="underline">
        Back to home
      </Link>
    </section>
  );
}
