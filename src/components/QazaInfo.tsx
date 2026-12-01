/** Короткая памятка. Раскрывается по нажатию, без JavaScript (тег <details>). */
export function QazaInfo() {
  return (
    <details className="bg-card mt-6 rounded-xl border p-4 text-sm leading-relaxed">
      <summary className="cursor-pointer font-semibold select-none">
        Памятка о каза-намазах
      </summary>
      <ul className="text-muted-foreground mt-3 list-disc space-y-2 pl-5">
        <li>Каза восполняют только фарз-намазы. Сунна не восполняется.</li>
        <li>
          Если точное число забыто, берут число побольше: лучше совершить
          лишний, чем недосчитать.
        </li>
        <li>
          Удобный способ: после каждого текущего фарза совершать один каза того
          же намаза. Так уходит 5 каза в день.
        </li>
        <li>
          Когда пропущенных много, в намерении говорят «первый (или последний)
          пропущенный бомдод, который на мне».
        </li>
        <li>По ханафитскому мазхабу витр тоже восполняется.</li>
        <li>Каза не совершают во время восхода, зенита и захода солнца.</li>
      </ul>
      <p className="text-muted-foreground mt-3 text-xs">
        Это краткая справка. По спорным вопросам уточните у имама.
      </p>
    </details>
  );
}
