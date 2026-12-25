"use client";
import { useEffect, useRef, useState } from "react";
import maplibregl, { GeoJSONSource } from "maplibre-gl";
import { places, Place } from "../data/agraPlaces";

type Pos = { lat: number; lng: number };
const spots: Record<string, Pos> = {
  "Fort gate": { lat: 27.1752, lng: 78.0215 },
  "Shah Jahan Park": { lat: 27.1742, lng: 78.0285 },
  "Lohar Gali": { lat: 27.1855, lng: 78.015 },
};
const key = process.env.NEXT_PUBLIC_GEOAPIFY_KEY;
const style = key
  ? `https://maps.geoapify.com/v1/styles/osm-bright/style.json?apiKey=${key}`
  : "https://tiles.openfreemap.org/styles/liberty";

function metres(a: Pos, b: Pos) {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 +
    Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(h));
}
const fmt = (m: number) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`);

export default function Radar() {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const me = useRef<maplibregl.Marker | null>(null);
  const [ready, setReady] = useState(false);
  const [demo, setDemo] = useState<string | null>("Fort gate");
  const [gps, setGps] = useState<Pos | null>(null);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState<Place | null>(null);
  const [open, setOpen] = useState(true);
  const pos = demo ? spots[demo] : gps;
  const today = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })).getDay();

  useEffect(() => {
    const m = new maplibregl.Map({ container: box.current!, style, center: [78.0215, 27.1765], zoom: 14, attributionControl: false });
    m.addControl(new maplibregl.AttributionControl({ compact: true }), "top-right");
    map.current = m;
    places.forEach((p) => {
      const el = document.createElement("button");
      el.className = "pin";
      el.setAttribute("aria-label", p.name);
      el.onclick = () => setPicked(p);
      new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(m);
    });
    m.on("load", () => {
      m.addSource("line", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      m.addLayer({ id: "line", type: "line", source: "line", paint: { "line-color": "#1B4332", "line-width": 4, "line-dasharray": [1, 1.5] } });
      setReady(true);
    });
    return () => { m.remove(); me.current = null; };
  }, []);

  useEffect(() => {
    if (demo) return;
    setGps(null);
    if (!navigator.geolocation) { setError("This browser has no location support. Use a demo spot."); return; }
    const id = navigator.geolocation.watchPosition(
      (p) => { setError(""); setGps({ lat: p.coords.latitude, lng: p.coords.longitude }); },
      (e) => setError(e.code === 1 ? "Location is blocked. Allow it in browser settings, or use a demo spot." : "No GPS signal yet. Move into the open or use a demo spot."),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [demo]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    if (!pos) { me.current?.remove(); me.current = null; }
    else {
      if (!me.current) {
        const el = document.createElement("div");
        el.className = "me";
        me.current = new maplibregl.Marker({ element: el }).setLngLat([pos.lng, pos.lat]).addTo(m);
      } else me.current.setLngLat([pos.lng, pos.lat]);
    }
    if (ready) (m.getSource("line") as GeoJSONSource).setData({
      type: "FeatureCollection",
      features: pos && picked ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [[pos.lng, pos.lat], [picked.lng, picked.lat]] } }] : [],
    });
  }, [pos, picked, ready]);

  // Move the camera on a new choice or first fix, not on every GPS tick
  const hasPos = !!pos;
  useEffect(() => {
    const m = map.current;
    if (!m || !pos) return;
    if (picked) m.fitBounds(new maplibregl.LngLatBounds([pos.lng, pos.lat], [pos.lng, pos.lat]).extend([picked.lng, picked.lat]),
      { padding: { top: 90, left: 50, right: 50, bottom: window.innerHeight * 0.45 }, maxZoom: 16 });
    else m.easeTo({ center: [pos.lng, pos.lat] });
  }, [picked, demo, hasPos]);

  const list = places.map((p) => ({ p, d: pos ? metres(pos, p) : null })).sort((a, b) => (a.d ?? 0) - (b.d ?? 0));

  return (
    <main className="relative h-dvh overflow-hidden">
      <div ref={box} style={{ position: "absolute", inset: 0 }} />
      <header className="absolute left-2 top-2 right-12 flex items-center gap-2 rounded-xl bg-[#FAF8F5] p-2 shadow">
        <strong className="text-[#1B4332]">AgraRadar</strong>
        <select aria-label="Location source" className="ml-auto min-w-0 rounded border border-[#1B4332] p-2"
          value={demo ?? "live"} onChange={(e) => { setError(""); setDemo(e.target.value === "live" ? null : e.target.value); }}>
          <option value="live">My live location</option>
          {Object.keys(spots).map((s) => <option key={s} value={s}>Demo: {s}</option>)}
        </select>
      </header>
      <section className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-[#FAF8F5] shadow-2xl pb-[env(safe-area-inset-bottom)]">
        <button className="w-full p-3 text-left font-bold text-[#1B4332]" aria-expanded={open} onClick={() => setOpen(!open)}>
          {pos ? "Nearest to you" : "Finding your location"} {open ? "▾" : "▴"}
        </button>
        {!demo && error && <p role="alert" className="px-3 pb-2 text-red-800">{error}</p>}
        {open && <ul className="max-h-[38dvh] overflow-y-auto">
          {list.map(({ p, d }) => (
            <li key={p.id} className="border-t border-stone-300">
              <button className={`w-full px-3 py-3 text-left ${picked?.id === p.id ? "bg-[#1B4332] text-white" : ""}`}
                aria-pressed={picked?.id === p.id} onClick={() => setPicked(picked?.id === p.id ? null : p)}>
                <span className="flex justify-between gap-3 font-semibold"><span>{p.name}</span><span className="shrink-0">{d !== null && fmt(d)}</span></span>
                <span className="block text-sm">{p.category}{p.closedDay === today && <b> (closed today)</b>}</span>
                {picked?.id === p.id && <span className="mt-1 block text-sm">{p.about} {p.tip} Best time: {p.bestTime}.{d !== null && ` About ${fmt(d)} in a straight line; walking will be longer.`}</span>}
              </button>
            </li>
          ))}
        </ul>}
      </section>
    </main>
  );
}
