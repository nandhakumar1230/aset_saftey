import { VOICES } from "@/lib/site-home";

/** "Eminent personalities about ASET" (live "Eminent personality."): alternating photo / quote rows. */
export function SiteVoices() {
  return (
    <section className="hv">
      <h2 className="hv__title">
        EMINENT PERSONALITIES <mark>ABOUT ASET</mark>
      </h2>
      {VOICES.map((v, i) => (
        <div key={v.author} className={i % 2 ? "hv-row hv-row--flip" : "hv-row"}>
          <div className="hv-row__photo">
            <img src={v.photo} alt={`Photo accompanying comments by ${v.author.split(",")[0]}`} />
          </div>
          <div className="hv-row__text">
            <p>
              <em>{v.quote}</em>
            </p>
            <ul>
              <li>
                <em>
                  <strong>{v.author}</strong>
                </em>
              </li>
            </ul>
          </div>
        </div>
      ))}
    </section>
  );
}

