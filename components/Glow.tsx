/*
 * COMPONENT: Glow
 * PURPOSE: The hero design's background: black with a gold → red glow (".glow-bg" in app/globals.css,
 *          drawn with CSS gradients so it stays smooth on phones). Put it as the first child of a
 *          "relative" section. It starts behind the navbar (-top-40) and fades out at the bottom.
 */
import type { ReactNode } from "react";

export default function Glow({ children }: { children?: ReactNode }) {
  return (
    <div
      aria-hidden="true"
      className="glow-bg pointer-events-none absolute inset-x-0 -top-40 bottom-0 select-none [mask-image:linear-gradient(to_bottom,black_80%,transparent)]"
    >
      {children}
    </div>
  );
}
