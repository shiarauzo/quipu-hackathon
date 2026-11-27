export function CsvSketch({ es }: { es: boolean }) {
  const bars = [
    { id: "1", value: 400 },
    { id: "2", value: 400 },
    { id: "3", value: 150 },
    { id: "7", value: 120 },
    { id: "8", value: 60 },
  ];
  const max = 400;
  return (
    <svg className="notebook-sketch" viewBox="0 0 680 320" role="img" aria-label={es ? "Tabla del CSV del quipu y gráfico de valores" : "Quipu CSV table and value chart"}>
      <g fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round">
        <path d="M 16 42 C 40 22, 200 18, 332 28 C 342 88, 346 186, 336 252 C 190 266, 44 258, 18 244 C 10 160, 8 86, 16 42 Z" />
        <path d="M 36 68 H 316 M 36 100 H 316 M 36 132 H 316 M 36 164 H 316 M 36 196 H 316 M 36 228 H 316" />
        <path d="M 82 68 V 228 M 158 68 V 228 M 228 68 V 228" />
      </g>
      <text className="notebook-caption" x="28" y="34">quipus.csv</text>
      <text className="notebook-ink" x="44" y="60">cuerda</text>
      <text className="notebook-ink" x="92" y="60">color</text>
      <text className="notebook-ink" x="170" y="60">valor</text>
      <text className="notebook-ink" x="240" y="60">tramo</text>
      {[
        ["1", "W", "400", "estatal"],
        ["2", "W:KB", "400", "estatal"],
        ["3", "KB", "150", "estatal"],
        ["7", "AB", "120", "local"],
        ["8", "AB", "60", "local"],
      ].map((row, index) => (
        <g key={row[0]} className="notebook-ink">
          <text x="44" y={90 + index * 32}>{row[0]}</text>
          <text x="92" y={90 + index * 32}>{row[1]}</text>
          <text x="170" y={90 + index * 32}>{row[2]}</text>
          <text x="240" y={90 + index * 32}>{row[3]}</text>
        </g>
      ))}
      <text className="notebook-note" x="108" y="252" transform="rotate(-7 108 252)">{es ? "una fila" : "one row"}</text>
      <text className="notebook-note" x="334" y="122" transform="rotate(-16 334 122)">W:KB</text>

      <g transform="translate(390 28)">
        <text className="notebook-note" x="0" y="14">{es ? "valor" : "value"}</text>
        <g fill="none" stroke="currentColor" strokeWidth="1.35">
          <path d="M 18 214 H 262 M 18 214 V 28" />
        </g>
        {bars.map((bar, index) => {
          const height = (bar.value / max) * 150;
          const x = 36 + index * 44;
          const y = 214 - height;
          return (
            <g key={bar.id}>
              <rect x={x} y={y} width="28" height={height} fill="none" stroke="currentColor" strokeWidth="1.35" />
              <text className="notebook-note" x={x + 14} y={y - 8} textAnchor="middle">{bar.value}</text>
              <text className="notebook-ink" x={x + 14} y="232" textAnchor="middle">{bar.id}</text>
            </g>
          );
        })}
        <text className="notebook-caption" x="36" y="258">{es ? "cuerdas de QU10001" : "cords from QU10001"}</text>
      </g>
    </svg>
  );
}

export function SqliteSketch({ es }: { es: boolean }) {
  return (
    <svg className="notebook-sketch" viewBox="0 0 680 320" role="img" aria-label={es ? "Archivo SQLite con tablas relacionadas" : "SQLite file with related tables"}>
      <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
        <path d="M 48 238 L 48 168 L 92 168 L 92 128 L 148 128 L 148 88 L 214 88 L 214 52 L 292 52 L 292 88 L 360 88 L 360 138 L 416 138 L 416 188 L 456 188 L 456 238 Z" />
        <path d="M 92 168 V 238 M 148 128 V 238 M 214 88 V 238 M 292 88 V 238 M 360 138 V 238 M 416 188 V 238" />
        <path d="M 214 238 V 210 H 250 V 238" />
        <path d="M 108 150 H 132 M 168 110 H 194 M 236 70 H 270 M 312 70 H 340 M 376 118 H 400" />
      </g>
      <text className="notebook-caption" x="214" y="42">quipus.sqlite</text>
      <text className="notebook-note" x="48" y="258">{es ? "inventario" : "inventory"}</text>

      <g transform="translate(478 18)">
        <text className="notebook-caption" x="8" y="0">{es ? "tabla: cuerdas" : "table: cords"}</text>
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <rect x="8" y="8" width="186" height="92" />
          <path d="M 8 32 H 194 M 52 8 V 100 M 118 8 V 100" />
        </g>
        <text className="notebook-ink" x="14" y="26">id</text>
        <text className="notebook-ink" x="58" y="26">color</text>
        <text className="notebook-ink" x="124" y="26">valor</text>
        <text className="notebook-ink" x="14" y="54">1</text>
        <text className="notebook-ink" x="58" y="54">W</text>
        <text className="notebook-ink" x="124" y="54">400</text>
        <text className="notebook-ink" x="14" y="76">2</text>
        <text className="notebook-ink" x="58" y="76">W:KB</text>
        <text className="notebook-ink" x="124" y="76">400</text>
        <text className="notebook-ink" x="14" y="96">3</text>
        <text className="notebook-ink" x="58" y="96">KB</text>
        <text className="notebook-ink" x="124" y="96">150</text>
      </g>

      <text className="notebook-note" x="536" y="132">{es ? "consultas" : "queries"}</text>
      <path d="M 456 188 C 490 168, 510 150, 536 140" fill="none" stroke="currentColor" strokeWidth="1.1" />

      <g transform="translate(478 148)">
        <text className="notebook-caption" x="8" y="0">{es ? "tabla: nudos" : "table: knots"}</text>
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <rect x="8" y="8" width="186" height="92" />
          <path d="M 8 32 H 194 M 62 8 V 100 M 124 8 V 100" />
        </g>
        <text className="notebook-ink" x="14" y="26">cuerda</text>
        <text className="notebook-ink" x="68" y="26">tipo</text>
        <text className="notebook-ink" x="132" y="26">valor</text>
        <text className="notebook-ink" x="14" y="54">1</text>
        <text className="notebook-ink" x="68" y="54">S</text>
        <text className="notebook-ink" x="132" y="54">400</text>
        <text className="notebook-ink" x="14" y="76">2</text>
        <text className="notebook-ink" x="68" y="76">S</text>
        <text className="notebook-ink" x="132" y="76">400</text>
      </g>
    </svg>
  );
}
