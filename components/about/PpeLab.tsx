"use client";

import { useState } from "react";
import type { PpeGroup } from "@/lib/about/campus-life";

/** PPE worker illustration and selectable protection groups. */
export function PpeLab({ groups }: { groups: PpeGroup[] }) {
  const [active, setActive] = useState(groups[0].key);
  const g = groups.find((x) => x.key === active)!;
  return (
    <div className="ab-ppe">
      <div className="ab-ppe__figure">
        <svg viewBox="0 0 300 620" role="img" aria-label="A safety worker wearing full personal protective equipment">
          {/* shadow */}
          <ellipse cx="150" cy="606" rx="92" ry="9" className="ppe-shadow" />
          {/* legs + coverall */}
          <g className="ppe-part ppe-body">
            <path d="M104 150 Q150 136 196 150 L214 214 L206 352 L94 352 L86 214 Z" />
            <path d="M96 346 L148 346 L144 560 L106 560 Z" />
            <path d="M152 346 L204 346 L194 560 L156 560 Z" />
            <path d="M104 150 L66 186 L52 312 L76 318 L94 214 Z" />
            <path d="M196 150 L234 186 L248 312 L224 318 L206 214 Z" />
            <path d="M100 262 H200 M100 276 H200" className="ppe-stripe" />
            <path d="M110 500 H142 M158 500 H190" className="ppe-stripe" />
          </g>
          {/* gloves */}
          <g className="ppe-part ppe-hand">
            <path d="M50 306 Q44 342 58 352 Q76 356 80 340 L78 312 Z" />
            <path d="M250 306 Q256 342 242 352 Q224 356 220 340 L222 312 Z" />
          </g>
          {/* boots */}
          <g className="ppe-part ppe-foot">
            <path d="M102 556 L146 556 L148 590 Q120 600 88 596 Q84 584 102 576 Z" />
            <path d="M154 556 L198 556 L212 576 Q216 590 200 596 Q172 600 152 590 Z" />
          </g>
          {/* neck + head */}
          <path d="M138 122 L162 122 L164 150 L136 150 Z" className="ppe-skin" />
          <ellipse cx="150" cy="92" rx="34" ry="40" className="ppe-skin" />
          {/* respirator */}
          <g className="ppe-part ppe-respiratory">
            <path d="M126 108 Q150 96 174 108 L170 128 Q150 142 130 128 Z" />
            <circle cx="122" cy="122" r="9" />
            <circle cx="178" cy="122" r="9" />
          </g>
          {/* goggles */}
          <g className="ppe-part ppe-eye">
            <path d="M118 82 H182" className="ppe-strap" />
            <rect x="124" y="76" width="52" height="20" rx="9" />
          </g>
          {/* ear muffs */}
          <g className="ppe-part ppe-hearing">
            <rect x="104" y="80" width="16" height="30" rx="7" />
            <rect x="180" y="80" width="16" height="30" rx="7" />
          </g>
          {/* helmet */}
          <g className="ppe-part ppe-head">
            <path d="M110 70 Q112 28 150 26 Q188 28 190 70 Z" />
            <path d="M100 70 H200 Q202 78 196 80 H104 Q98 78 100 70 Z" />
            <path d="M150 26 V68" className="ppe-stripe" />
          </g>
        </svg>
      </div>
      <div className="ab-ppe__side">
        <ul className="ab-ppe__chips" aria-label="Protection groups">
          {groups.map((x) => (
            <li key={x.key}>
              <button type="button" className={active === x.key ? "is-active" : undefined} aria-pressed={active === x.key} onClick={() => setActive(x.key)}>
                {x.title}
              </button>
            </li>
          ))}
        </ul>
        <div className="ab-ppe__panel" aria-live="polite" key={g.key}>
          <p className="ab-eyebrow">{g.title}</p>
          <ul>
            {g.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
