import { CAMPUSES } from "@/lib/about/shared";
import { TN_PATH, TN_VIEWBOX, project } from "@/lib/about/tn";

/**
 * Chennai or Coimbatore → Thoothukudi over a small Tamil Nadu outline. The dotted flight path is drawn as the band
 * scrolls through view: SiteEffects sets --p (0..1) on the [data-progress] wrapper and the reveal mask follows it.
 */
export function PilotRoute({ city = "chennai" }: { city?: "chennai" | "coimbatore" }) {
  const origin = CAMPUSES[city];
  const isCoimbatore = city === "coimbatore";
  const [cx, cy] = project(origin.lonLat);
  const [tx, ty] = project(CAMPUSES.flying.lonLat);
  const d = isCoimbatore
    ? `M${cx} ${cy} C ${cx + 90} ${cy + 50}, ${tx + 40} ${ty - 130}, ${tx} ${ty}`
    : `M${cx} ${cy} C ${cx + 40} ${cy + 170}, ${tx + 160} ${ty - 200}, ${tx} ${ty}`;
  const maskId = `route-mask-${city}`;
  const labelX = isCoimbatore ? 14 : -12;
  const labelAnchor = isCoimbatore ? "start" : "end";
  return (
    <div className="ab-route" data-progress="">
      <svg viewBox={TN_VIEWBOX} role="img" aria-label={`Map of Tamil Nadu: theory in ${origin.short}, flight training in Thoothukudi`}>
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse">
            <path d={d} pathLength={1} className="ab-route__reveal" />
          </mask>
        </defs>
        <path d={TN_PATH} className="ab-route__state" />
        <path d={d} className="ab-route__path" mask={`url(#${maskId})`} />
        <g className="ab-route__pin" transform={`translate(${cx} ${cy})`}>
          <circle r="7" />
          <text x={labelX} y="-14" textAnchor={labelAnchor}>
            {origin.short}
          </text>
          <text x={labelX} y="4" textAnchor={labelAnchor} className="ab-route__sub">
            Theory
          </text>
        </g>
        <g className="ab-route__pin ab-route__pin--end" transform={`translate(${tx} ${ty})`}>
          <circle r="7" />
          <text x="14" y="-6">
            Thoothukudi
          </text>
          <text x="14" y="12" className="ab-route__sub">
            Flying
          </text>
        </g>
      </svg>
    </div>
  );
}
