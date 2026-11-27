const edges = [
  {
    className: "ink-edge ink-edge-top",
    viewBox: "0 0 1000 24",
    d: "M 0 12 C 180 8 380 16 500 11 S 820 16 1000 12",
  },
  {
    className: "ink-edge ink-edge-right",
    viewBox: "0 0 24 1000",
    d: "M 12 0 C 8 180 16 380 11 500 S 16 820 12 1000",
  },
  {
    className: "ink-edge ink-edge-bottom",
    viewBox: "0 0 1000 24",
    d: "M 1000 12 C 820 16 620 8 500 13 S 180 8 0 12",
  },
  {
    className: "ink-edge ink-edge-left",
    viewBox: "0 0 24 1000",
    d: "M 12 1000 C 16 820 8 620 13 500 S 8 180 12 0",
  },
] as const;

export function InkFrame() {
  return (
    <div className="ink-frame" aria-hidden="true">
      {edges.map(edge => (
        <svg key={edge.className} className={edge.className} viewBox={edge.viewBox} preserveAspectRatio="none">
          <path
            className="ink-stroke"
            fill="none"
            stroke="currentColor"
            strokeLinecap="square"
            strokeLinejoin="miter"
            vectorEffect="non-scaling-stroke"
            d={edge.d}
          />
        </svg>
      ))}
    </div>
  );
}
