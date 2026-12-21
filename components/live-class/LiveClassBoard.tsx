"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

export type LiveClassItem = {
  id: string;
  title: string;
  meeting_uri: string;
  space_name: string;
  status: "LIVE" | "ENDED";
  created_at: string;
  ended_at: string | null;
};

function formatStartTime(mysqlOrIso: string) {
  const normalized = mysqlOrIso.includes("T") ? mysqlOrIso : `${mysqlOrIso.replace(" ", "T")}Z`;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return mysqlOrIso;
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function openMeetPopup(meetingUri: string) {
  const width = 1100;
  const height = 700;
  const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
  const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));
  const features = `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,location=no,status=no,resizable=yes,scrollbars=yes`;

  const popup = window.open(meetingUri, "LiveClass", features);
  if (!popup || popup.closed || typeof popup.closed === "undefined") {
    window.alert("Popup blocked by your browser. Use the direct link below the button to open Google Meet.");
    return false;
  }
  popup.focus();
  return true;
}

/**
 * Interactive Live Class board: lets instructors start/end Google Meet sessions
 * (auto-launching the Meet popup on start) and lets students see active LIVE classes
 * via a dark Live Classroom Stage card and controlled popup window.
 */
export function LiveClassBoard() {
  const [classes, setClasses] = useState<LiveClassItem[]>([]);
  const [featuredId, setFeaturedId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [endingId, setEndingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchActive = useCallback(async () => {
    if (document.visibilityState === "hidden") return;
    try {
      const res = await fetch("/api/live-class/active", { cache: "no-store" });
      const data = (await res.json()) as { ok?: boolean; classes?: LiveClassItem[]; error?: string };
      if (!res.ok) {
        if (data?.error) setError(data.error);
        return;
      }
      const next = data.classes ?? [];
      setClasses(next);
      setFeaturedId((prev) => (prev && next.some((c) => c.id === prev) ? prev : (next[0]?.id ?? null)));
      setError(null);
    } catch {
      // Keep existing state if a background poll fails transiently.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchActive();
    const timer = window.setInterval(() => {
      void fetchActive();
    }, 15_000);
    const onVis = () => {
      if (document.visibilityState === "visible") void fetchActive();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [fetchActive]);

  const onStartClass = async (e: FormEvent) => {
    e.preventDefault();
    if (starting) return;
    setStarting(true);
    setError(null);

    try {
      const res = await fetch("/api/live-class/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() || "Live Session" }),
      });
      const raw = await res.text();
      let data: { ok?: boolean; class?: LiveClassItem; error?: string } = {};
      try {
        data = raw ? (JSON.parse(raw) as typeof data) : {};
      } catch {
        // Non-JSON response (e.g. dev server restarting or proxy error).
      }
      if (!res.ok || !data.class) {
        setError(data?.error || `Could not start live class (HTTP ${res.status}).`);
        return;
      }
      const created = data.class;
      setClasses((prev) => [created, ...prev.filter((c) => c.id !== created.id)]);
      setFeaturedId(created.id);
      setTitle("");
      openMeetPopup(created.meeting_uri);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error while starting live class.");
    } finally {
      setStarting(false);
    }
  };

  const onEndClass = async (id: string) => {
    if (endingId) return;
    setEndingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/live-class/${encodeURIComponent(id)}/end`, { method: "POST" });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data?.error || "Could not end live class.");
        return;
      }
      setClasses((prev) => {
        const remaining = prev.filter((c) => c.id !== id);
        setFeaturedId((cur) => (cur === id ? (remaining[0]?.id ?? null) : cur));
        return remaining;
      });
    } catch {
      setError("Network error while ending live class.");
    } finally {
      setEndingId(null);
    }
  };

  const onJoinClass = (cls: LiveClassItem) => {
    void fetch(`/api/live-class/${encodeURIComponent(cls.id)}/join`, {
      method: "POST",
      keepalive: true,
    }).catch(() => {});
    openMeetPopup(cls.meeting_uri);
  };

  const featured = classes.find((c) => c.id === featuredId) ?? classes[0] ?? null;

  return (
    <div className="ab-wrap">
      <header className="lc-header">
        <p className="ab-eyebrow">Live Classroom</p>
        <h1 className="lc-title">Live Classes</h1>
        <p className="lc-sub">
          Instructors can launch an instant Google Meet session below. Active classes appear automatically for students to join.
        </p>
      </header>

      <form className="lc-controls" onSubmit={onStartClass}>
        <input
          type="text"
          className="lc-controls__input"
          placeholder="Class title or topic (optional, defaults to Live Session)"
          aria-label="Class title or topic"
          maxLength={255}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit" className="lc-btn lc-btn--primary" disabled={starting}>
          {starting ? "Starting Meet..." : "Start Class"}
        </button>
      </form>

      {error && (
        <div className="lc-alert" role="alert">
          {error}
        </div>
      )}

      {featured && (
        <section className="lc-stage" aria-label={`Live Classroom Stage for ${featured.title}`}>
          <div className="lc-stage__meet">
            <span className="lc-badge lc-badge--dark">
              <span className="lc-badge__dot" aria-hidden="true" />
              LIVE CLASS IN PROGRESS
            </span>
            <h3>{featured.title}</h3>
            <p className="lc-stage__meta">Started at {formatStartTime(featured.created_at)}</p>
            <div className="lc-stage__meet-actions">
              <button type="button" className="lc-btn lc-btn--primary" onClick={() => onJoinClass(featured)}>
                Join Live Classroom
              </button>
              <button
                type="button"
                className="lc-btn lc-btn--stage-end"
                disabled={endingId === featured.id}
                onClick={() => onEndClass(featured.id)}
              >
                {endingId === featured.id ? "Ending..." : "End Class"}
              </button>
            </div>
            <a
              href={featured.meeting_uri}
              target="_blank"
              rel="noopener noreferrer"
              className="lc-stage__direct"
              onClick={() => {
                void fetch(`/api/live-class/${encodeURIComponent(featured.id)}/join`, {
                  method: "POST",
                  keepalive: true,
                }).catch(() => {});
              }}
            >
              Popup blocked? Open Google Meet directly in a new tab ↗
            </a>
          </div>
        </section>
      )}

      <div className="lc-section-head">
        <h2>Active Sessions</h2>
        <span className="lc-sync">Auto-refreshes every 15s</span>
      </div>

      {loading ? (
        <div className="lc-empty">
          <h3>Checking active classes...</h3>
        </div>
      ) : classes.length === 0 ? (
        <div className="lc-empty">
          <h3>No live classes running right now</h3>
          <p>When an instructor starts a session, it will appear here automatically.</p>
        </div>
      ) : (
        <div className="lc-grid">
          {classes.map((cls) => (
            <article key={cls.id} className="lc-card">
              <div>
                <div className="lc-card__top">
                  <span className="lc-badge">
                    <span className="lc-badge__dot" aria-hidden="true" />
                    LIVE
                  </span>
                  <span className="lc-time">Started {formatStartTime(cls.created_at)}</span>
                </div>
                <h3 className="lc-card__title">{cls.title}</h3>
              </div>
              <div className="lc-card__actions">
                <button
                  type="button"
                  className="lc-btn lc-btn--dark"
                  onClick={() => onJoinClass(cls)}
                >
                  Join Live Class
                </button>
                <button
                  type="button"
                  className="lc-btn lc-btn--outline"
                  disabled={endingId === cls.id}
                  onClick={() => onEndClass(cls.id)}
                >
                  {endingId === cls.id ? "Ending..." : "End Class"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
