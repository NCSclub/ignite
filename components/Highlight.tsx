/*
 * COMPONENT: Highlight
 * OWNER: Fadi
 * PURPOSE: Shows a text from lib/event.ts where words between *stars* are orange,
 *          like the design: "Think without *limits*." → "limits" in orange.
 */
type HighlightProps = {
  text: string;
};

export default function Highlight({ text }: HighlightProps) {
  const parts = text.split(/\*([^*]+)\*/);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="text-ignite">
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}
