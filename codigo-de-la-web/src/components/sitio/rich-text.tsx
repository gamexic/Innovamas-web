import { richSegments } from "@/lib/site/view";
import { cn } from "@/lib/utils";

/** Texto con *palabras resaltadas* (en negrita azul). */
export function RichText({
  text,
  strongClassName,
}: {
  text: string;
  strongClassName?: string;
}) {
  return (
    <>
      {richSegments(text).map((part, i) =>
        part.strong ? (
          <strong key={i} className={cn("font-bold text-web-blue", strongClassName)}>
            {part.text}
          </strong>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  );
}
