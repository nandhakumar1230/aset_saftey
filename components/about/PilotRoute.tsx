import { CAMPUSES } from "@/lib/about/shared";
import { TN_PATH, TN_VIEWBOX, project } from "@/lib/about/tn";

/**
 * Chennai → Thoothukudi over a small Tamil Nadu outline. The dotted flight path is drawn as the band scrolls
 * through view: SiteEffects sets --p (0..1) on the [data-progress] wrapper and the reveal mask follows it.
 */
export function PilotRoute() {
  const [cx, cy] = project(CAMPUSES.chennai.lonLat);
  const [tx, ty] = project(CAMPUSES.flying.lonLat);
  // A gentle arc out over the Bay of Bengal side of the state.
  const d = `M${cx} ${cy} C ${cx + 40} ${cy + 170}, ${tx + 160} ${ty - 200}, ${tx} ${ty}`;
  return (
    <div className="ab-route" data-progress="">
      <svg viewBox={TN_VIEWBOX} role="img" aria-label="Map of Tamil Nadu: theory in Chennai, flight training in Thoothukudi">
        <defs>
          <mask id="route-mask" maskUnits="userSpaceOnUse">
            <path d={d} pathLength={1} className="ab-route__reveal" />
          </mask>
        </defs>
        <path d={TN_PATH} className="ab-route__state" />
        <path d={d} className="ab-route__path" mask="url(#route-mask)" />
        <g className="ab-route__pin" transform={`translate(${cx} ${cy})`}>
          <circle r="7" />
          <text x="-12" y="-14" textAnchor="end">
            Chennai
          </text>
          <text x="-12" y="4" textAnchor="end" className="ab-route__sub">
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
