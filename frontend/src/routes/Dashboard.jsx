import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { eventApi } from "../api/eventApi";
import { applicationApi } from "../api/applicationApi";
import { filterEvents, recentApplications, summarize } from "./dashboardModel";
import "./Dashboard.css";

const INTERVAL = 20000;
const SAMPLE_COUNTS = [14, 18, 16, 21, 24, 23, 28, 31, 30, 35, 38, 40];
const fmt = value => value == null ? "—" : Number(value).toLocaleString();
const date = value => value ? new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "—";
const time = value => value ? new Date(value).toLocaleTimeString(undefined, { hour12: false }) : "—";
const statusLabel = status => String(status || "Unknown").replaceAll("_", " ").toLowerCase();
const statusColor = status => ["APPLICATIONS_OPEN", "PUBLISHED"].includes(status) ? "good" : ["DRAFT", "APPLICATIONS_PAUSED"].includes(status) ? "warn" : "";

function ForecastLab() {
  const [horizon, setHorizon] = useState(3);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function run() {
    setLoading(true); setError(""); setResult(null);
    try {
      const response = await fetch("/planning/v1/forecast", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ counts: SAMPLE_COUNTS, horizon })
      });
      if (!response.ok) throw new Error("Analytics service unavailable. Start the Python service and retry.");
      setResult(await response.json());
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }
  const values = [...SAMPLE_COUNTS, ...(result?.predictions || [])];
  const max = Math.max(...values, 1);
  return <section className="aqx-panel aqx-forecast">
    <div className="aqx-panel-head"><div><span className="aqx-overline">Planning laboratory</span><h2>Registration forecast</h2></div><span className="aqx-tag">SAMPLE DATA</span></div>
    <p>Forecast aggregate registration volume for event staffing using a fitted linear trend. No individual applicant data is used.</p>
    <div className="aqx-chart" role="img" aria-label={"Sample registration counts: " + SAMPLE_COUNTS.join(", ") + (result ? ". Forecast: " + result.predictions.join(", ") : "")}>
      {values.map((v,i) => <div key={i} className={i >= SAMPLE_COUNTS.length ? "prediction" : ""} style={{height: (8 + v/max*92)+"%"}} title={"Period "+(i+1)+": "+v} />)}
    </div>
    <div className="aqx-chart-labels"><span>Past 12 periods</span><span>{result ? "Forecast (dashed)" : "Historical sample"}</span></div>
    <div className="aqx-lab-controls"><label>Forecast horizon <select value={horizon} onChange={e => { setHorizon(Number(e.target.value)); setResult(null); }} disabled={loading}><option value={3}>3 periods</option><option value={5}>5 periods</option><option value={7}>7 periods</option></select></label><button className="aqx-button aqx-accent" onClick={run} disabled={loading}>{loading ? "Fitting model…" : "Run forecast"}</button></div>
    {error && <p className="aqx-alert" role="alert">{error}</p>}
    {result && <div className="aqx-result"><strong>Next period: {result.predictions[0]}</strong><span>In-sample RMSE: {result.rmse} registrations · {result.model}</span><small>Illustrative trend, not a guarantee of future registrations.</small></div>}
  </section>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({});
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [partial, setPartial] = useState(false);
  const [error, setError] = useState("");
  const [lastSync, setLastSync] = useState(null);
  const [requestCount, setRequestCount] = useState(0);
  const [duration, setDuration] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [auto, setAuto] = useState(true);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const inFlight = useRef(false);
  const alive = useRef(true);

  const refresh = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    setError("");
    const start = performance.now();
    try {
      const raw = await eventApi.list();
      const list = Array.isArray(raw) ? raw : raw?.content || [];
      const results = await Promise.all(list.map(async e => {
        const [counts, applications] = await Promise.allSettled([
          applicationApi.statistics(e.id),
          applicationApi.list(e.id, { page: 0, size: 5, sort: "submittedAt", direction: "desc" })
        ]);
        return { id: e.id, counts: counts.status === "fulfilled" ? counts.value : null,
          applicants: applications.status === "fulfilled" ? (applications.value?.content || []).map(a => ({ ...a, eventId: e.id, eventName: e.name })) : [],
          incomplete: counts.status !== "fulfilled" || applications.status !== "fulfilled" };
      }));
      if (!alive.current) return;
      setEvents(list);
      setStats(Object.fromEntries(results.map(r => [r.id, r.counts])));
      setActivity(recentApplications(results.map(r => r.applicants)));
      setPartial(results.some(r => r.incomplete));
      setLastSync(Date.now());
      setRequestCount(c => c + 1);
      setDuration(Math.round(performance.now() - start));
    } catch {
      if (alive.current) setError("Unable to reach the event API. Previously loaded data is retained. Check your connection or sign in again.");
    } finally {
      inFlight.current = false;
      if (alive.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    refresh();
    return () => { alive.current = false; };
  }, [refresh]);

  useEffect(() => {
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(clock);
  }, []);

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => { if (document.visibilityState === "visible") refresh(); }, INTERVAL);
    return () => clearInterval(id);
  }, [auto, refresh]);

  const totals = summarize(events, stats);
  const online = lastSync && !error;
  const filtered = filterEvents(events, query, status);
  const metrics = [
    ["Events", lastSync ? events.length : null, "All organizer events"],
    ["Open registrations", lastSync ? totals.activeEvents : null, "Accepting applications"],
    ["Applications", lastSync ? totals.totalApplications : null, "Total submissions"],
    ["Pending review", lastSync ? totals.pendingEvaluation : null, "Awaiting evaluation"]
  ];
  return <main className="aqx-dashboard">
    <header className="aqx-heading">
      <div><span className="aqx-overline">Organizer workspace</span><h1>Command center</h1><p>Welcome, {user?.firstName || user?.email?.split("@")[0] || "Organizer"}.</p></div>
      <div className="aqx-heading-actions"><Link className="aqx-button aqx-secondary" to="/events">All events</Link><Link className="aqx-button aqx-accent" to="/events/create">＋ Create event</Link></div>
    </header>
    <section className="aqx-hero">
      <div className="aqx-hero-content"><div className="aqx-live"><span className={online ? "aqx-dot active" : "aqx-dot"}></span>{online ? "CONNECTED • REAL API" : loading ? "CONNECTING TO API" : "API UNAVAILABLE"}</div>
      <h2>Every event.<br/>One clear view.</h2><p>Track registrations, manage event operations and review applications from your organizer workspace.</p>
      <a className="aqx-hero-link" href="/demo/" target="_blank" rel="noreferrer">Explore interactive demo ↗</a>
      </div>
      <div className="aqx-hero-clock"><span>LOCAL SESSION TIME</span><strong>{time(now)}</strong><small>Organizer session</small></div>
    </section>
    <div className="aqx-stream">
      <div><span className={"aqx-dot "+(online ? "active" : "")}></span><strong>{online ? "API connected" : "API offline"}</strong></div>
      <div><span>Last sync</span><strong>{time(lastSync)}</strong></div>
      <div><span>Sync duration</span><strong>{duration == null ? "—" : duration+" ms"}</strong></div>
      <div><span>Successful syncs</span><strong>{requestCount}</strong></div>
      <div><span>Data age</span><strong>{lastSync ? Math.max(0,Math.floor((now-lastSync)/1000))+"s" : "—"}</strong></div>
      <div className="aqx-stream-actions"><label><input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)} /> Auto 20s</label><button className="aqx-button aqx-secondary" onClick={refresh} disabled={loading}>{loading ? "Syncing…" : "↻ Refresh"}</button></div>
    </div>
    {error && <p className="aqx-alert" role="alert">{error}</p>}
    {!error && partial && <p className="aqx-alert" role="status">Some application data could not be loaded. Missing totals are displayed as unavailable; recent activity may be incomplete.</p>}
    <div className="aqx-metrics">{metrics.map(([label,value,detail],i)=><article className={"aqx-metric "+(i===1?"highlight":"")} key={label}><div><span>{label}</span><span className="aqx-metric-marker">◈</span></div><strong>{fmt(value)}</strong><small>{detail}</small></article>)}</div>
    <div className="aqx-middle">
      <section className="aqx-panel aqx-event-panel"><div className="aqx-panel-head"><div><span className="aqx-overline">Operations</span><h2>Event portfolio</h2></div><Link to="/events" className="aqx-text-link">Manage ↗</Link></div>
        <div className="aqx-filters"><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find an event…" aria-label="Search events"/><select value={status} onChange={e=>setStatus(e.target.value)} aria-label="Filter event status"><option value="all">All statuses</option>{[...new Set(events.map(e=>e.status))].filter(Boolean).map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></div>
        {!filtered.length ? <div className="aqx-empty"><strong>{loading && !lastSync ? "Loading events…" : events.length ? "No matching events" : "Your event portfolio is empty"}</strong><p>{events.length ? "Try another search or status." : "Create an event to start accepting registrations."}</p>{!events.length && !loading && <Link className="aqx-button aqx-accent" to="/events/create">Create event</Link>}</div> :
        <div className="aqx-event-list">{filtered.map(e=><article className="aqx-event" key={e.id}><div className="aqx-event-icon">{(e.sport || "S").slice(0,2).toUpperCase()}</div><div className="aqx-event-name"><strong>{e.name}</strong><span>{e.sport || "Sport"} · {e.location || "No location"} · {date(e.startDate)}</span></div><span className={"aqx-tag "+statusColor(e.status)}>{statusLabel(e.status)}</span><span className="aqx-event-count"><b>{fmt(stats[e.id]?.totalApplications)}</b><small>applications</small></span><Link to={"/events/"+e.id} className="aqx-text-link">Open ↗</Link></article>)}</div>}
      </section>
      <section className="aqx-panel aqx-activity"><div className="aqx-panel-head"><div><span className="aqx-overline">Application feed</span><h2>Recent activity</h2></div><span className="aqx-tag">{partial ? "PARTIAL" : "API"}</span></div>
      {!activity.length ? <div className="aqx-empty"><strong>No activity to display</strong><p>New applications appear here after synchronization.</p></div> : <div className="aqx-activity-list">{activity.map(a=><Link key={a.eventId+"-"+a.applicationId} to={"/events/"+a.eventId+"/applications"}><span className="aqx-app-icon">↗</span><div><strong>Application #{a.applicationId}</strong><small>{a.eventName} · {date(a.applicationDate)}</small></div><span className="aqx-tag">{statusLabel(a.status)}</span></Link>)}</div>}
      </section>
    </div>
    <div className="aqx-middle aqx-bottom"><ForecastLab/><section className="aqx-panel"><div className="aqx-panel-head"><div><span className="aqx-overline">Workflow</span><h2>Application overview</h2></div></div><div className="aqx-pipeline">{[["Pending review", totals.pendingEvaluation],["Evaluated",totals.evaluated],["Selected",totals.selected],["Accepted",totals.accepted],["Declined",totals.declined]].map(([label,value])=><div key={label}><span>{label}</span><div className="aqx-bar"><i style={{width: (lastSync && totals.totalApplications ? Math.min(100,(value||0)/totals.totalApplications*100) : 0)+"%"}}/></div><strong>{fmt(lastSync ? value : null)}</strong></div>)}</div><p className="aqx-note">Counts reflect the backend workflow; categories may overlap. Selection decisions remain the organizer's responsibility.</p></section></div>
    <footer className="aqx-footer">AthletiQ Pro · Organizer workspace <span>Live API data · Demo telemetry runs separately</span></footer>
  </main>;
}
