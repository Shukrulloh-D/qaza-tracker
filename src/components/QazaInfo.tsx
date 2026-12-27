import { useT } from "@/i18n";

/** Короткая памятка. Раскрывается по нажатию, без JavaScript (тег <details>). */
export function QazaInfo() {
  const t = useT().qaza;
  return (
    <details className="bg-card mt-6 rounded-xl border p-4 text-sm leading-relaxed">
      <summary className="cursor-pointer font-semibold select-none">
        {t.infoTitle}
      </summary>
      <ul className="text-muted-foreground mt-3 list-disc space-y-2 pl-5">
        {t.info.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p className="text-muted-foreground mt-3 text-xs">{t.infoFoot}</p>
    </details>
  );
}
