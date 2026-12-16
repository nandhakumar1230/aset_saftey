import type { Campus } from "@/lib/about/shared";
import { MapEmbed } from "./MapEmbed";

/** A campus's contact card (wireframe "… CAMPUS CONTACT") with Get Directions, Call Now and a click-to-load map. */
export function CampusContact({ campus, label }: { campus: Campus; label: string }) {
  const rows: [string, string, string?][] = [
    ["Address", campus.address],
    [campus.key === "flying" ? "Admissions" : "Mobile", campus.mobile, `tel:${campus.tel}`],
    ...(campus.landline ? ([["Landline", campus.landline, `tel:${campus.landline.replace(/\s/g, "")}`]] as [string, string, string][]) : []),
    ["WhatsApp", campus.whatsapp],
  ];
  return (
    <div className="ab-contact" data-reveal="up">
      <div className="ab-contact__info">
        <p className="ab-eyebrow">{label}</p>
        <dl>
          {rows.map(([k, v, href]) => (
            <div key={k}>
              <dt>{k === "Address" && campus.key === "flying" ? "Location" : k}</dt>
              <dd>{href ? <a href={href}>{v}</a> : v}</dd>
            </div>
          ))}
        </dl>
        <div className="ab-btns">
          <a className="ab-btn ab-btn--red" href={campus.maps} target="_blank" rel="noopener noreferrer">
            Get Directions
          </a>
          <a className="ab-btn ab-btn--line" href={`tel:${campus.tel}`}>
            Call Now
          </a>
        </div>
      </div>
      <MapEmbed src={campus.embed} title={`Map: ${campus.name}`} />
    </div>
  );
}
