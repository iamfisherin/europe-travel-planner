"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, CalendarDays, CheckCircle2, CloudSun, Shirt, Luggage, Wallet, Plus, ArrowUp, ArrowDown, Trash2, ExternalLink, TrainFront, Ship, Plane, ShieldCheck, CloudUpload, Menu, X, RefreshCw } from "lucide-react";
import { imageDataUrl, readJourney, writeJourney } from "../lib/local-journey";

type Stop = { id: string; city: string; country: string; days: number; lat: number; lon: number; kind: string; note: string; transport: string };
type Item = { id: string; title: string; done: boolean; category: string; due?: string; amount?: number; link?: string; note?: string };
type Outfit = { id: string; title: string; note: string; image: string };
type Journey = { startDate: string; stops: Stop[]; tasks: Item[]; packing: Item[]; outfits: Outfit[]; budget: number };
type Tab = "home" | "route" | "prep" | "packing" | "style" | "weather" | "guide";

const cityOptions = [
  { city: "慕尼黑", country: "德国", lat: 48.137, lon: 11.576, kind: "城市", note: "啤酒花园、老城与博物馆" },
  { city: "萨尔茨堡", country: "奥地利", lat: 47.801, lon: 13.045, kind: "湖区大本营", note: "同一家酒店连住；老城与湖区各地从这里往返" },
  { city: "圣吉尔根 · 沃尔夫冈湖", country: "奥地利", lat: 47.766, lon: 13.365, kind: "湖区", note: "湖畔散步、游船与山景" },
  { city: "巴德伊舍", country: "奥地利", lat: 47.712, lon: 13.619, kind: "湖区", note: "温泉小城，也是湖区换乘点" },
  { city: "哈尔施塔特／上特劳恩", country: "奥地利", lat: 47.562, lon: 13.649, kind: "湖区", note: "哈尔施塔特湖与达赫施泰因山" },
  { city: "维也纳", country: "奥地利", lat: 48.208, lon: 16.373, kind: "城市", note: "建筑、咖啡馆与博物馆" },
  { city: "阿特湖", country: "奥地利", lat: 47.913, lon: 13.54, kind: "湖区", note: "湖光与小镇" },
  { city: "戈绍", country: "奥地利", lat: 47.584, lon: 13.535, kind: "湖区", note: "戈绍湖与山景" },
];
const lakeDayTrips = [
  { city: "富施尔湖", lat: 47.796, lon: 13.3, image: "/photos/fuschlsee.jpg", travel: "巴士 150 约 40 分钟", plan: "湖边步道与轻松午餐", source: "https://www.salzkammergut.at/en/visitor-information/arrival.html" },
  { city: "沃尔夫冈湖", lat: 47.766, lon: 13.365, image: "/photos/wolfgangsee.jpg", travel: "巴士约 50–100 分钟，视到达湖畔哪一站而定", plan: "圣吉尔根或圣沃尔夫冈，择一慢游", source: "https://www.salzkammergut.at/en/visitor-information/arrival.html" },
  { city: "巴德伊舍", lat: 47.712, lon: 13.619, image: "/photos/bad-ischl.jpg", travel: "巴士 150 往返，查询当日班次", plan: "小城散步、咖啡馆与温泉", source: "https://badischl.salzkammergut.at/service/anreise-und-lage.html" },
  { city: "哈尔施塔特", lat: 47.562, lon: 13.649, image: "/photos/hallstatt.jpg", travel: "较远，巴士需换乘；预留整天", plan: "湖畔小镇与观景，提早核对回程", source: "https://www.hallstatt.net/service-eng/anreise-en-US/austria-by-bus" },
];
const cityPhotos: Record<string, string> = { 慕尼黑: "/photos/munich.jpg", 萨尔茨堡: "/photos/salzburg.jpg", 维也纳: "/photos/vienna.jpg", "圣吉尔根 · 沃尔夫冈湖": "/photos/wolfgangsee.jpg", 巴德伊舍: "/photos/bad-ischl.jpg", "哈尔施塔特／上特劳恩": "/photos/hallstatt.jpg" };
const photoCredits = [
  { name: "慕尼黑 · Anastasiya Dalenka", url: "https://unsplash.com/photos/a-view-of-a-city-from-a-high-point-of-view-WJsGUDk-x74" },
  { name: "萨尔茨堡 · David Fucsku", url: "https://unsplash.com/photos/panoramic-view-of-salzburg-city-with-salzach-river-HWtkoYbN-D4" },
  { name: "富施尔湖 · Michael Metschl", url: "https://www.pexels.com/photo/aerial-view-of-lake-fuschl-in-austria-18284921/" },
  { name: "城市漫步 · Bob Jung", url: "https://www.pexels.com/photo/panorama-of-an-empty-street-in-a-european-city-18597960/" },
  { name: "湖边慢游 · Franz Bachinger", url: "https://www.pexels.com/photo/scenic-view-of-a-lake-near-a-mountain-8355215/" },
  { name: "轻徒步 · Niklas Jeromin", url: "https://www.pexels.com/photo/misty-alpine-pathway-in-oetz-tirol-austria-33330206/" },
  { name: "沃尔夫冈湖 · Lok Kwan", url: "https://unsplash.com/photos/green-hill-with-houses-overlooking-a-turquoise-lake-and-mountains-SvKaLU0eSBc" },
  { name: "巴德伊舍 · Alin Andersen", url: "https://unsplash.com/photos/river-between-trees-during-daytime-9YNH4ub8P1Y" },
  { name: "哈尔施塔特 · Fajar Al Hadi", url: "https://unsplash.com/photos/a-small-village-on-a-lake-surrounded-by-mountains-LZoX9EwLBI4" },
  { name: "维也纳 · jens schwan", url: "https://unsplash.com/photos/schonbrunn-palace-in-vienna-under-a-clear-blue-sky-QVgy6ytNr9c" },
  { name: "云上飞行 · Anastasiya Vragova", url: "https://www.pexels.com/photo/wing-of-aircraft-flying-over-clouds-at-sundown-6791741/" },
  { name: "山景客房 · zeng jinwen", url: "https://www.pexels.com/photo/serene-hotel-room-with-mountain-view-30835932/" },
  { name: "街角咖啡座 · GIUSEPPE DE BERGOLIS", url: "https://www.pexels.com/photo/charming-european-street-with-empty-cafe-tables-38785164/" },
  { name: "咖啡与面包 · Parth Patel", url: "https://www.pexels.com/photo/cozy-cafe-setting-with-coffee-and-croissants-37751492/" },
];
const uid = () => crypto.randomUUID();
const seed: Journey = {
  startDate: "",
  budget: 30000,
  stops: [cityOptions[0], cityOptions[1], cityOptions[5]].map((s, i) => ({ ...s, id: ["stop0", "stop1", "stop5"][i], days: [2, 9, 3][i], transport: ["航班", "火车", "火车"][i] })),
  tasks: [
    { id: "t1", title: "核对申根签证申请国与官方材料清单", done: false, category: "签证" },
    { id: "t2", title: "检查护照有效期并预约签证", done: false, category: "签证" },
    { id: "t3", title: "比较国际机票与进出城市", done: false, category: "机票" },
    { id: "t4", title: "预订慕尼黑与维也纳住宿", done: false, category: "住宿" },
    { id: "t5", title: "预订萨尔茨堡连住酒店，优先考虑车站／巴士站交通", done: false, category: "住宿" },
    { id: "t6", title: "核对湖区往返巴士、火车及游船班次", done: false, category: "交通" },
    { id: "t7", title: "购买旅行保险并保存保单", done: false, category: "保险" },
  ],
  packing: ["护照与签证材料备份", "旅行保险与预订确认", "舒适步行鞋", "轻薄防水外套", "分层穿搭衣物", "欧标转换插头", "常用药品", "雨伞或折叠雨衣"].map((title, i) => ({ id: "p" + i, title, done: false, category: i < 2 ? "证件" : i < 5 ? "衣物" : "随身" })),
  outfits: [],
};
function consolidateLegacyRoute(journey: Journey): Journey {
  const oldCities = ["慕尼黑", "萨尔茨堡", "圣吉尔根 · 沃尔夫冈湖", "巴德伊舍", "哈尔施塔特／上特劳恩", "维也纳"];
  if (journey.stops.length !== oldCities.length || !journey.stops.every((stop, index) => stop.city === oldCities[index])) return journey;
  const [munich, salzburg, , , , vienna] = journey.stops;
  const lakeDays = journey.stops.slice(1, 5).reduce((days, stop) => days + Number(stop.days || 0), 0);
  return { ...journey, stops: [munich, { ...salzburg, kind: "湖区大本营", note: "同一家酒店连住；老城与湖区各地从这里往返", days: lakeDays }, vienna], tasks: journey.tasks.map(task => task.id === "t5" && task.title === "预订湖区住宿，确认近车站或巴士站" ? { ...task, title: "预订萨尔茨堡连住酒店，优先考虑车站／巴士站交通" } : task.id === "t6" && task.title === "核对火车、巴士和游船班次" ? { ...task, title: "核对湖区往返巴士、火车及游船班次" } : task) };
}
const tabs: { id: Tab; label: string; icon: typeof MapPin }[] = [
  { id: "home", label: "总览", icon: MapPin }, { id: "route", label: "路线", icon: TrainFront },
  { id: "prep", label: "准备", icon: CheckCircle2 }, { id: "packing", label: "物品", icon: Luggage },
  { id: "style", label: "穿搭", icon: Shirt }, { id: "weather", label: "天气", icon: CloudSun }, { id: "guide", label: "注意事项", icon: ShieldCheck },
];
const journalSections: { id: Tab; kicker: string; title: string; note: string; image: string; icon: typeof MapPin }[] = [
  { id: "prep", kicker: "01 · BEFORE YOU GO", title: "出发前准备", note: "签证 · 机票 · 住宿", image: "/photos/editorial-flight.jpg", icon: Plane },
  { id: "guide", kicker: "02 · LOCAL NOTES", title: "当地注意事项", note: "礼仪 · 交通 · 实用提醒", image: "/photos/editorial-cafe.jpg", icon: ShieldCheck },
  { id: "packing", kicker: "03 · PACK LIGHT", title: "出行物品清单", note: "一件一件，轻松收好", image: "/packing-illustration.svg", icon: Luggage },
  { id: "style", kicker: "04 · STYLE NOTES", title: "穿搭灵感", note: "城市 · 湖边 · 山路", image: "/photos/outfit-lake.jpg", icon: Shirt },
  { id: "weather", kicker: "05 · WEATHER", title: "天气与季节", note: "出发前再看实时预报", image: "/photos/wolfgangsee.jpg", icon: CloudSun },
  { id: "route", kicker: "06 · THE ROUTE", title: "湖区路线地图", note: "萨尔茨堡连住，慢慢出发", image: "/photos/hallstatt.jpg", icon: MapPin },
];
const formatDay = (iso: string) => iso ? new Date(iso + "T12:00:00").toLocaleDateString("zh-CN", { month: "long", day: "numeric" }) : "";
const offsetDate = (iso: string, days: number) => { if (!iso) return ""; const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };
const escapeLink = (url?: string) => url && /^https:\/\//i.test(url) ? url : "";

function RouteMap({ stops, selected, onSelect }: { stops: Stop[]; selected: string; onSelect: (id: string) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const layer = useRef<any>(null);
  const [mapReady, setMapReady] = useState(false);
  useEffect(() => {
    if (!el.current || map.current) return;
    let cancelled = false;
    const boot = () => {
      if (cancelled || !el.current || map.current || !(window as any).L) return;
      const L = (window as any).L;
      map.current = L.map(el.current, { zoomControl: false, scrollWheelZoom: false }).setView([47.9, 13.6], 7);
      L.control.zoom({ position: "bottomright" }).addTo(map.current);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap contributors" }).addTo(map.current);
      layer.current = L.layerGroup().addTo(map.current);
      setMapReady(true);
    };
    if ((window as any).L) boot();
    else {
      if (!document.querySelector('link[data-leaflet]')) { const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"; css.dataset.leaflet = "1"; document.head.appendChild(css); }
      const script = document.createElement("script"); script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"; script.onload = boot; script.onerror = () => { if (el.current) el.current.classList.add("map-failed"); }; document.body.appendChild(script);
    }
    return () => { cancelled = true; if (map.current) { map.current.remove(); map.current = null; } };
  }, []);
  useEffect(() => {
    if (!map.current || !layer.current) return;
    const L = (window as any).L; layer.current.clearLayers();
    const coords = stops.map(s => [s.lat, s.lon]);
    if (coords.length > 1) L.polyline(coords, { color: "#736f50", weight: 4, opacity: .9, dashArray: "7 6" }).addTo(layer.current);
    const salzburg = stops.find(s => s.city === "萨尔茨堡");
    if (salzburg) lakeDayTrips.forEach(trip => {
      L.polyline([[salzburg.lat, salzburg.lon], [trip.lat, trip.lon]], { color: "#ad8c61", weight: 2, opacity: .8, dashArray: "3 7" }).addTo(layer.current);
      L.circleMarker([trip.lat, trip.lon], { radius: 7, color: "#fffaf1", weight: 2, fillColor: "#ad8c61", fillOpacity: 1 }).addTo(layer.current).bindTooltip(trip.city + " · 当天往返");
    });
    stops.forEach((s, i) => {
      const active = s.id === selected;
      const icon = L.divIcon({ className: "route-marker" + (active ? " is-active" : ""), html: "<span>" + (i + 1) + "</span>", iconSize: [30, 30], iconAnchor: [15, 15] });
      L.marker([s.lat, s.lon], { icon }).addTo(layer.current).bindTooltip(s.city).on("click", () => onSelect(s.id));
    });
    const visibleCoords = salzburg ? [...coords, ...lakeDayTrips.map(trip => [trip.lat, trip.lon])] : coords;
    if (visibleCoords.length) map.current.fitBounds(visibleCoords, { padding: [36, 36], maxZoom: 9 });
  }, [stops, selected, onSelect, mapReady]);
  return <div className="map-wrap"><div ref={el} className="map-canvas"><div className="map-fallback">地图加载中…<br /><small>可在下方路线列表选择城市</small></div></div></div>;
}

export default function Home() {
  const [data, setData] = useState<Journey>(seed);
  const [ready, setReady] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [saveState, setSaveState] = useState("读取中");
  const [tab, setTab] = useState<Tab>("home");
  const [selected, setSelected] = useState("stop1");
  const [menu, setMenu] = useState(false);
  const [newTask, setNewTask] = useState("");
  const [newPack, setNewPack] = useState("");
  const [newCity, setNewCity] = useState("");
  const [weather, setWeather] = useState<any>(null);
  const [climate, setClimate] = useState<{ low: number; high: number; month: number } | null>(null);
  const [weatherState, setWeatherState] = useState("");
  const [uploading, setUploading] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    readJourney<Journey>().then(async saved => {
      if (saved) {
        const current = consolidateLegacyRoute(saved);
        setData(current);
        if (current !== saved) await writeJourney(current);
      }
      setSaveState("已保存在本机");
    }).catch(() => setSaveState("本机存储不可用")).finally(() => setReady(true));
  }, []);
  useEffect(() => {
    if (!ready) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShowIntro(false); return; }
    const timer = window.setTimeout(() => setShowIntro(false), 1650);
    return () => window.clearTimeout(timer);
  }, [ready]);
  const update = (fn: (old: Journey) => Journey) => {
    setData(old => { const next = fn(old); if (saveTimer.current) clearTimeout(saveTimer.current); setSaveState("保存中…"); saveTimer.current = setTimeout(async () => {
      try { await writeJourney(next); setSaveState("已保存在本机"); }
      catch { setSaveState("保存失败，请检查浏览器存储空间"); }
    }, 700); return next; });
  };
  const total = data.stops.reduce((n, s) => n + Number(s.days || 0), 0);
  const totalSpent = data.tasks.reduce((n, t) => n + Number(t.amount || 0), 0);
  const complete = data.tasks.filter(x => x.done).length;
  const city = data.stops.find(s => s.id === selected) || data.stops[0];
  const stopDates = useMemo(() => { let n = 0; return data.stops.map(s => { const start = offsetDate(data.startDate, n); n += Number(s.days || 0); return { id: s.id, start, end: offsetDate(data.startDate, n - 1) }; }); }, [data.stops, data.startDate]);
  useEffect(() => {
    if (!city) return;
    const controller = new AbortController();
    const targetDate = stopDates.find(x => x.id === city.id)?.start;
    const horizon = targetDate ? Math.ceil((new Date(targetDate + "T12:00:00").getTime() - Date.now()) / 86400000) : 999;
    if (horizon < 0 || horizon > 15) { setWeather(null); setWeatherState("行程日期尚未进入预报范围。下方展示历史同期参考。"); return; }
    setWeatherState("正在获取预报…");
    fetch("https://api.open-meteo.com/v1/forecast?latitude=" + city.lat + "&longitude=" + city.lon + "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto&forecast_days=16", { signal: controller.signal })
      .then(r => r.json() as Promise<any>).then(r => { if (!r.daily) throw new Error(); const i = r.daily.time.indexOf(targetDate); if (i < 0) throw new Error(); setWeather({ high: r.daily.temperature_2m_max[i], low: r.daily.temperature_2m_min[i], rain: r.daily.precipitation_probability_max[i], date: targetDate }); setWeatherState(""); })
      .catch(() => { if (!controller.signal.aborted) { setWeather(null); setWeatherState("暂时无法获取天气预报，请稍后再试。"); } });
    return () => controller.abort();
  }, [city?.id, data.startDate, data.stops]);
  useEffect(() => {
    if (!city) return;
    const controller = new AbortController();
    const month = data.startDate ? Number(data.startDate.slice(5, 7)) : 5;
    const mm = String(month).padStart(2, "0");
    const endDay = new Date(2025, month, 0).getDate();
    fetch("https://archive-api.open-meteo.com/v1/archive?latitude=" + city.lat + "&longitude=" + city.lon + "&start_date=2025-" + mm + "-01&end_date=2025-" + mm + "-" + endDay + "&daily=temperature_2m_max,temperature_2m_min&timezone=auto", { signal: controller.signal })
      .then(r => r.json() as Promise<any>).then(r => {
        const hi = r.daily?.temperature_2m_max?.filter((n: number | null) => n != null);
        const lo = r.daily?.temperature_2m_min?.filter((n: number | null) => n != null);
        if (!hi?.length || !lo?.length) throw new Error();
        setClimate({ high: Math.round(hi.reduce((a: number, b: number) => a + b, 0) / hi.length), low: Math.round(lo.reduce((a: number, b: number) => a + b, 0) / lo.length), month });
      }).catch(() => { if (!controller.signal.aborted) setClimate(null); });
    return () => controller.abort();
  }, [city?.id, data.startDate]);
  const patchStop = (id: string, values: Partial<Stop>) => update(d => ({ ...d, stops: d.stops.map(s => s.id === id ? { ...s, ...values } : s) }));
  const moveStop = (id: string, delta: number) => update(d => { const a = [...d.stops]; const i = a.findIndex(x => x.id === id); const j = i + delta; if (j < 0 || j >= a.length) return d; [a[i], a[j]] = [a[j], a[i]]; return { ...d, stops: a }; });
  const addItem = (key: "tasks" | "packing", title: string, category: string) => { if (!title.trim()) return; update(d => ({ ...d, [key]: [...d[key], { id: uid(), title: title.trim(), done: false, category }] })); key === "tasks" ? setNewTask("") : setNewPack(""); };
  const patchItem = (key: "tasks" | "packing", id: string, values: Partial<Item>) => update(d => ({ ...d, [key]: d[key].map(x => x.id === id ? { ...x, ...values } : x) }));
  const removeItem = (key: "tasks" | "packing", id: string) => update(d => ({ ...d, [key]: d[key].filter(x => x.id !== id) }));
  const addCity = () => { const option = cityOptions.find(x => x.city === newCity); if (!option) return; const id = uid(); update(d => ({ ...d, stops: [...d.stops, { ...option, id, days: 2, transport: "火车" }] })); setSelected(id); setNewCity(""); };
  const upload = async (file?: File) => {
    if (!file) return; setUploading(true);
    try {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5_000_000 || file.size === 0) throw new Error("请上传 5 MB 以内的 JPG、PNG 或 WebP 图片");
      const image = await imageDataUrl(file);
      update(d => ({ ...d, outfits: [...d.outfits, { id: uid(), title: file.name.replace(/\.[^.]+$/, ""), note: "", image }] }));
    }
    catch (e) { alert(e instanceof Error ? e.message : "上传失败"); } finally { setUploading(false); }
  };
  const openTab = (id: Tab) => { setTab(id); setMenu(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  if (!ready) return <main className="loading"><span className="loading-mark">❦</span><span>正在翻开你的旅行手账…</span></main>;
  return <div className="app-shell">
    {showIntro && <div className="intro-screen" aria-hidden="true"><div className="intro-photo" /><div className="intro-paper"><span>LAKEBOUND · 2027</span><strong>一页页，走向山与湖。</strong><em>Germany · Austria · Slow Days</em></div></div>}
    <aside className={"sidebar " + (menu ? "open" : "")}>
      <div className="brand"><div className="brand-mark">❦</div><div><strong>Europe Trip Planner</strong><span>德国 · 奥地利湖区手账</span></div></div>
      <div className="side-kicker">你的行程</div>
      <nav>{tabs.map(({ id, label, icon: Icon }) => <button key={id} className={"nav-item " + (tab === id ? "active" : "")} onClick={() => openTab(id)}><Icon size={19} strokeWidth={1.8} />{label}</button>)}</nav>
      <div className="sidebar-note"><span className="eyebrow">2027 · 春末初夏</span><strong>{total} 天慢游计划</strong><p>萨尔茨堡连住，轻装往返湖区小镇。</p></div>
      <div className="sync"><span className={saveState === "已同步" ? "sync-dot" : "sync-dot waiting"} />{saveState}</div>
    </aside>
    {menu && <button className="menu-shade" aria-label="关闭菜单" onClick={() => setMenu(false)} />}
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMenu(!menu)} aria-label="打开菜单">{menu ? <X size={23} /> : <Menu size={23} />}</button><span className="topbar-crumb">我的旅程 <span>/</span> {tabs.find(x => x.id === tab)?.label}</span><span className="topbar-right"><CalendarDays size={16} /> 2027 年 5–6 月 · 待定</span></header>
      <div className="content" key={tab}>
        {tab === "home" && <>
          <section className="hero"><div className="hero-copy"><span className="eyebrow light">EUROPE TRAVEL JOURNAL · 2027</span><h1>把时间，<br />留给湖光山色。</h1><p>在萨尔茨堡住下来，白天慢慢走访奥地利湖区，晚上回到熟悉的房间。</p><button className="hero-button" onClick={() => openTab("route")}>翻开我的行程 <span>↗</span></button></div><div className="hero-art"><div className="hero-scribble">My Europe Journey ♡<br /><small>lakes, little towns & slow mornings</small></div><div className="hero-stamp">EUROPE<br />TRAVEL<br />2027</div><div className="polaroid"><div className="polaroid-photo" /><span>Moments by the lake ♡</span></div><span className="art-caption">SALZKAMMERGUT, AUSTRIA</span></div></section>
          <div className="stat-grid"><div className="stat"><span>预计旅程</span><strong>{total}<small> 天</small></strong><p>{data.stops.length} 个住宿地</p></div><div className="stat"><span>湖区大本营</span><strong>{data.stops.find(s => s.city === "萨尔茨堡")?.days || 0}<small> 天</small></strong><p>萨尔茨堡连住</p></div><div className="stat"><span>准备进度</span><strong>{complete}<small> / {data.tasks.length}</small></strong><p>项已完成</p></div></div>
          <div className="journal-title"><span className="eyebrow">PLAN · PACK · EXPLORE · REMEMBER</span><h2>翻开旅程的每一页 <span aria-hidden="true">♡</span></h2><p>从出发前的准备，到湖边的每一个慢早晨。</p></div>
          <div className="journal-grid">{journalSections.map(({ id, kicker, title, note, image, icon: Icon }) => <button className="journal-card" key={id} onClick={() => openTab(id)}><span className="journal-image"><img src={image} alt="" loading="lazy" /></span><span className="journal-paper"><span className="journal-kicker"><Icon size={18} strokeWidth={1.5} />{kicker}</span><strong>{title}</strong><small>{note}</small><span className="journal-arrow" aria-hidden="true">↗</span></span></button>)}</div>
          <div className="section-head"><div><span className="eyebrow">THE ROUTE</span><h2>沿着山与湖前行</h2></div><button className="text-link" onClick={() => openTab("route")}>编辑路线 ↗</button></div>
          <div className="route-strip">{data.stops.map((s, i) => <button key={s.id} onClick={() => { setSelected(s.id); openTab("route"); }} className="route-stop">{cityPhotos[s.city] && <span className="route-photo"><img src={cityPhotos[s.city]} alt={`${s.city}旅行照片`} loading="lazy" /></span>}<span className="route-index">{String(i + 1).padStart(2, "0")}</span><strong>{s.city}</strong><small>{s.days} 天 · {s.kind}</small></button>)}</div>
          {data.stops.some(s => s.city === "萨尔茨堡") && <p className="home-base-note">湖区小旅行：富施尔湖 · 沃尔夫冈湖 · 巴德伊舍 · 哈尔施塔特，从萨尔茨堡当天往返。</p>}
          <div className="home-columns"><div className="panel"><div className="panel-head"><h3>出发前，先做好这些</h3><button onClick={() => openTab("prep")}>查看全部 ↗</button></div>{data.tasks.filter(x => !x.done).slice(0, 4).map(t => <label className="check-row" key={t.id}><input type="checkbox" checked={t.done} onChange={e => patchItem("tasks", t.id, { done: e.target.checked })} /><span>{t.title}</span><small>{t.category}</small></label>)}</div><div className="panel weather-teaser"><span className="eyebrow">WEATHER NOTE</span><CloudSun size={38} strokeWidth={1.5} /><h3>先了解季节，再看预报</h3><p>旅行日期确定后，临近出发会显示每日预报。现在可查看湖区穿衣参考。</p><button className="text-link" onClick={() => openTab("weather")}>查看天气 ↗</button></div></div>
        </>}
        {tab === "route" && <>
          <PageHead kicker="ROUTE PLANNER" title="住在萨尔茨堡，慢游湖区" desc="示例按慕尼黑 2 天、萨尔茨堡连住 9 天、维也纳 3 天安排；湖区当天往返，不用频繁换酒店。" />
          <div className="route-summary"><label>出发日期 <input type="date" value={data.startDate} onChange={e => update(d => ({ ...d, startDate: e.target.value }))} /></label><div><span>行程总长</span><strong>{total} 天</strong></div><div><span>萨尔茨堡连住</span><strong>{data.stops.find(s => s.city === "萨尔茨堡")?.days || 0} 天</strong></div></div>
          <div className="route-layout"><div><RouteMap stops={data.stops} selected={selected} onSelect={setSelected} /><p className="fineprint">主路线连接住宿地，支线表示从萨尔茨堡当天往返；均不是实际道路或铁路线路。地图数据 © OpenStreetMap contributors。</p></div><div className="route-list">{data.stops.map((s, i) => <article className={"stop-card " + (selected === s.id ? "selected" : "")} key={s.id} onClick={() => setSelected(s.id)}><div className="stop-top"><span className="stop-number">{String(i + 1).padStart(2, "0")}</span><div><small>{s.country} · {s.kind}</small><h3>{s.city}</h3></div><div className="stop-actions"><button title="上移" onClick={e => { e.stopPropagation(); moveStop(s.id, -1); }}><ArrowUp size={15} /></button><button title="下移" onClick={e => { e.stopPropagation(); moveStop(s.id, 1); }}><ArrowDown size={15} /></button><button title="删除" onClick={e => { e.stopPropagation(); update(d => ({ ...d, stops: d.stops.filter(x => x.id !== s.id) })); }}><Trash2 size={15} /></button></div></div><p>{s.note}</p><div className="stop-bottom"><label>住宿 <input type="number" min="1" max="30" value={s.days} onChange={e => patchStop(s.id, { days: Math.max(1, Number(e.target.value) || 1) })} /> 天</label><label>抵达方式 <select value={s.transport} onChange={e => patchStop(s.id, { transport: e.target.value })}>{["航班", "火车", "巴士", "巴士／火车", "游船", "自驾", "其他"].map(x => <option key={x}>{x}</option>)}</select></label></div>{stopDates[i]?.start && <small className="date-note">{formatDay(stopDates[i].start)} — {formatDay(stopDates[i].end)}</small>}</article>)}<div className="add-city"><select value={newCity} onChange={e => setNewCity(e.target.value)}><option value="">需要时增加住宿地</option>{cityOptions.map(x => <option key={x.city}>{x.city}</option>)}</select><button className="primary small" onClick={addCity} disabled={!newCity}><Plus size={16} /> 添加</button></div></div></div>
          {data.stops.some(s => s.city === "萨尔茨堡") && <section className="daytrip-section"><div className="section-head"><div><span className="eyebrow">DAY TRIPS FROM SALZBURG</span><h2>同一家酒店，四个湖区方向</h2></div></div><p>建议留 2–3 天给萨尔茨堡老城，其他日子按天气挑选一处出游；哈尔施塔特路程更长，安排完整一天。以下交通时间均为单程参考。</p><div className="daytrip-grid">{lakeDayTrips.map(trip => <article className="daytrip-card" key={trip.city}><div className="daytrip-photo"><img src={trip.image} alt={`${trip.city}风景`} loading="lazy" /></div><div className="daytrip-body"><span className="eyebrow">当天往返 · 不换酒店</span><h3>{trip.city}</h3><p>{trip.plan}</p><small><TrainFront size={15} />{trip.travel}</small><a href={trip.source} target="_blank" rel="noreferrer">查看当地交通说明 ↗</a></div></article>)}</div></section>}
          <div className="info-banner"><TrainFront size={19} /><span>地图实线虚线分别表示住宿地顺序与当天往返方向，并非实际道路。巴士和火车时刻会变化；出发前请在 <a href="https://www.oebb.at/en/" target="_blank" rel="noreferrer">ÖBB</a> 及当地交通官网核对，尤其注意回程末班车。</span></div>
        </>}
        {tab === "prep" && <>
          <PageHead kicker="BEFORE YOU GO" title="把准备工作，变得有条理" desc="集中记录签证、机票、住宿和交通，完成一项就勾掉一项。" />
          <div className="prep-top"><div className="progress-card"><span className="eyebrow">PREPARATION</span><h3>{complete} / {data.tasks.length} 项已完成</h3><div className="progress-track"><span style={{ width: (data.tasks.length ? complete / data.tasks.length * 100 : 0) + "%" }} /></div><p>按自己的节奏准备，重要事项别忘记设截止日期。</p></div><div className="budget-card"><Wallet size={23} /><label>总预算（人民币）<input type="number" min="0" value={data.budget} onChange={e => update(d => ({ ...d, budget: Math.max(0, Number(e.target.value) || 0) }))} /></label><div>已记录支出 <strong>¥{totalSpent.toLocaleString()}</strong></div></div></div>
          <div className="editorial-strip" aria-label="旅行准备灵感"><figure><img src="/photos/editorial-flight.jpg" alt="云层上的机翼" loading="lazy" /><figcaption>01 / 飞往欧洲</figcaption></figure><figure><img src="/photos/editorial-hotel.jpg" alt="空房间外的山景" loading="lazy" /><figcaption>02 / 安顿下来</figcaption></figure><figure><img src="/photos/editorial-coffee.jpg" alt="咖啡与面包静物" loading="lazy" /><figcaption>03 / 慢慢出发</figcaption></figure></div>
          {["签证", "机票", "住宿", "交通", "保险", "其他"].map(category => { const items = data.tasks.filter(x => x.category === category); if (!items.length && category !== "其他") return null; return <section className="task-section" key={category}><h3>{category}<span>{items.filter(x => x.done).length}/{items.length}</span></h3>{items.map(t => <div className="task-card" key={t.id}><div className="task-main"><input type="checkbox" checked={t.done} onChange={e => patchItem("tasks", t.id, { done: e.target.checked })} /><input className={t.done ? "done" : ""} aria-label="任务名称" value={t.title} onChange={e => patchItem("tasks", t.id, { title: e.target.value })} /><button className="icon-btn" onClick={() => removeItem("tasks", t.id)} aria-label="删除任务"><Trash2 size={16} /></button></div><div className="task-fields"><label>截止 <input type="date" value={t.due || ""} onChange={e => patchItem("tasks", t.id, { due: e.target.value })} /></label><label>费用 ¥ <input type="number" min="0" value={t.amount ?? ""} placeholder="0" onChange={e => patchItem("tasks", t.id, { amount: Number(e.target.value) || 0 })} /></label><label>相关链接 <input type="url" value={t.link || ""} placeholder="https://" onChange={e => patchItem("tasks", t.id, { link: e.target.value })} /></label>{escapeLink(t.link) && <a href={escapeLink(t.link)} target="_blank" rel="noreferrer" aria-label="打开相关链接"><ExternalLink size={17} /></a>}</div><input className="task-note" value={t.note || ""} placeholder="添加备注或确认号（请勿填写护照号、银行卡号）" onChange={e => patchItem("tasks", t.id, { note: e.target.value })} /></div>)}</section>; })}
          <div className="add-row"><input value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="添加一项准备事项…" onKeyDown={e => e.key === "Enter" && addItem("tasks", newTask, "其他")} /><button className="primary" onClick={() => addItem("tasks", newTask, "其他")}><Plus size={17} /> 添加事项</button></div>
          <div className="info-banner"><ShieldCheck size={20} /><span>德国与奥地利同时停留时，签证申请国需按最终主要目的地判断。办理前查看 <a href="https://www.eeas.europa.eu/delegations/china/schengen-visa-application-process-essential-guide_en" target="_blank" rel="noreferrer">欧盟驻华申根签证指引</a> 及对应使领馆要求。</span></div>
        </>}
        {tab === "packing" && <>
          <PageHead kicker="PACKING LIST" title="带上需要的，轻装出发" desc="清单可以随时增减，出发前在手机上逐项检查。" />
          <div className="packing-summary"><Luggage size={27} /><div><strong>{data.packing.filter(x => x.done).length} / {data.packing.length}</strong><span>件物品已收好</span></div></div>
          <div className="packing-postcard"><div className="packing-postcard-photo"><img src="/packing-illustration.svg" alt="旅行箱与衣物插画" loading="lazy" /></div><div><span className="eyebrow">A LITTLE PACKING NOTE</span><strong>留一点空间，装下旅途里的新发现。</strong><p>证件放在随手可取的地方；湖边和山上多备一件轻薄外层。</p><span className="hand-signature">Pack light, travel slowly ♡</span></div></div>
          {["证件", "衣物", "随身", "其他"].map(category => { const items = data.packing.filter(x => x.category === category); if (!items.length) return null; return <section className="pack-section" key={category}><h3>{category}</h3>{items.map(x => <label className="pack-row" key={x.id}><input type="checkbox" checked={x.done} onChange={e => patchItem("packing", x.id, { done: e.target.checked })} /><input className={x.done ? "done" : ""} value={x.title} onChange={e => patchItem("packing", x.id, { title: e.target.value })} aria-label="物品名称" /><button className="icon-btn" onClick={e => { e.preventDefault(); removeItem("packing", x.id); }} aria-label="删除物品"><Trash2 size={16} /></button></label>)}</section>; })}
          <div className="add-row"><input value={newPack} onChange={e => setNewPack(e.target.value)} placeholder="还需要带什么？" onKeyDown={e => e.key === "Enter" && addItem("packing", newPack, "其他")} /><button className="primary" onClick={() => addItem("packing", newPack, "其他")}><Plus size={17} /> 加入清单</button></div>
        </>}
        {tab === "style" && <>
          <PageHead kicker="STYLE NOTES" title="从城市街头，到湖边山路" desc="实用的分层穿搭建议，也留一块空间收藏你自己的灵感。" />
          <div className="outfit-grid">{[
            { image: "/photos/outfit-city.jpg", position: "center 70%", tag: "CITY DAYS", title: "城市漫步", text: "轻薄内搭＋长裤＋好走的鞋，外加一件方便穿脱的外套。", items: ["舒适步行鞋", "轻薄外套"] },
            { image: "/photos/outfit-lake.jpg", position: "center 55%", tag: "LAKESIDE", title: "湖边慢游", text: "湖边早晚可能偏凉。带上针织层和防风外套，方便坐船与散步。", items: ["针织衫", "防风外套"] },
            { image: "/photos/outfit-hike.jpg", position: "center 68%", tag: "MOUNTAIN AIR", title: "轻徒步", text: "以防滑鞋、防水外层和轻便背包为主；上山前再核对当天预报。", items: ["防滑步行鞋", "轻薄防水外套"] },
          ].map(card => <article className="outfit-card" key={card.title}><div className="outfit-art"><img src={card.image} alt={`${card.title}的无人风景`} style={{ objectPosition: card.position }} loading="lazy" /></div><span className="eyebrow">{card.tag}</span><h3>{card.title}</h3><p>{card.text}</p><button onClick={() => { update(d => ({ ...d, packing: [...d.packing, ...card.items.filter(title => !d.packing.some(x => x.title === title)).map(title => ({ id: uid(), title, done: false, category: "衣物" }))] })); setTab("packing"); }}>加入清单 <Plus size={15} /></button></article>)}</div>
          <div className="section-head"><div><span className="eyebrow">YOUR MOODBOARD</span><h2>我的穿搭灵感板</h2></div></div>
          <div className="mood-grid">{data.outfits.map(o => <article className="mood-card" key={o.id}><img src={o.image} alt={o.title} /><input value={o.title} aria-label="灵感标题" onChange={e => update(d => ({ ...d, outfits: d.outfits.map(x => x.id === o.id ? { ...x, title: e.target.value } : x) }))} /><textarea value={o.note} placeholder="记下搭配想法…" onChange={e => update(d => ({ ...d, outfits: d.outfits.map(x => x.id === o.id ? { ...x, note: e.target.value } : x) }))} /><button className="icon-btn" onClick={() => update(d => ({ ...d, outfits: d.outfits.filter(x => x.id !== o.id) }))} aria-label="移除灵感"><Trash2 size={16} /></button></article>)}<label className="upload-card"><CloudUpload size={26} /><strong>{uploading ? "上传中…" : "上传你的风景灵感"}</strong><span>JPG / PNG / WebP，最多 5 MB</span><input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={e => upload(e.target.files?.[0])} /></label></div>
        </>}
        {tab === "weather" && <>
          <PageHead kicker="WEATHER WATCH" title="看天气，也看出行时节" desc="出发日期确定后，临近旅行时可查看每座城市的每日预报。" />
          <div className="weather-layout"><div className="panel"><label className="field-label">选择停留地<select value={city?.id || ""} onChange={e => setSelected(e.target.value)}>{data.stops.map(s => <option key={s.id} value={s.id}>{s.city}</option>)}</select></label><div className="weather-visual"><CloudSun size={62} strokeWidth={1.25} /><span>{city?.city}</span>{weather ? <><strong>{weather.low}° – {weather.high}°C</strong><small>{formatDay(weather.date)} · 降水概率 {weather.rain}% · 实际预报</small></> : climate ? <><strong>{climate.low}° – {climate.high}°C</strong><small>2025 年 {climate.month} 月日均高／低温 · 历史参考</small></> : <><strong>春末 · 初夏</strong><small>历史数据暂不可用</small></>}</div><p className="weather-status">{weatherState}</p></div><div className="panel climate-card"><span className="eyebrow">PLAN AHEAD</span><h3>湖区天气，适合分层准备</h3><p>湖边、城市与山上的体感可能不同。准备防水外套、舒适的鞋和可随时增减的衣物；上山或乘船当天再查看实时预报。</p><div className="climate-source"><RefreshCw size={16} />历史月平均值只能辅助准备，不代表 2027 年出行当天的天气。</div><a className="text-link" href="https://open-meteo.com/en/docs/historical-weather-api" target="_blank" rel="noreferrer">查看历史天气数据 ↗</a></div></div>
          <div className="info-banner"><CloudSun size={20} /><span>Open-Meteo 的预报最长约 16 天。日期更远时，本页不会把长期天气参考显示为实际预报。</span></div>
        </>}
        {tab === "guide" && <>
          <PageHead kicker="LOCAL NOTES" title="注意事项：当地礼仪与交通" desc="从萨尔茨堡出发的实用备忘。票务、营业时间和景点规定可能调整，临出发再核对。" />
          <div className="guide-grid"><article className="guide-card"><ShieldCheck size={26} /><h3>当地习惯与礼仪</h3><p>进店可先问好；在车厢里控制音量。教堂、博物馆与自然保护区的拍照、服装和步道规定，以入口告示为准。</p></article><article className="guide-card"><TrainFront size={26} /><h3>火车与购票</h3><p>乘坐 ÖBB 区域列车前先备好有效车票。手机实名票通常要配合带照片的身份证件查验；跨城列车看清票种和班次限制。</p><a href="https://www.oebb.at/en/tickets-kundenkarten/weg-zum-ticket" target="_blank" rel="noreferrer">查看 ÖBB 购票说明 ↗</a></article><article className="guide-card"><MapPin size={26} /><h3>萨尔茨堡住客交通票</h3><p>在萨尔茨堡州住宿可向酒店领取 Guest Mobility Ticket，停留期间用于州内公共交通。去州外目的地或乘游船前，另查适用范围。</p><a href="https://www.salzburg.info/en/travel-info/arrival-traffic/guest_mobility_ticket" target="_blank" rel="noreferrer">查看官方适用范围 ↗</a></article><article className="guide-card"><Ship size={26} /><h3>湖区巴士与游船</h3><p>每天挑一个方向轻松往返，出发时先保存回程班次。游船依季节运营；哈尔施塔特火车站在湖对岸，进镇需考虑渡船衔接。</p><a href="https://www.hallstatt.net/service-eng/anreise-en-US/austria-by-rail/" target="_blank" rel="noreferrer">查看哈尔施塔特交通 ↗</a></article><article className="guide-card"><CalendarDays size={26} /><h3>营业与预约</h3><p>小店、餐厅和景点的营业日与最后入场时间各不相同。想去的博物馆、缆车或餐厅，前一晚再看官网和预约状态。</p></article><article className="guide-card"><Plane size={26} /><h3>证件与保险</h3><p>出行前核对护照、签证、保险及预订确认；保留可离线查看的电子备份，并记下酒店地址与紧急联系人。</p><a href="https://www.eeas.europa.eu/delegations/china/schengen-visa-application-process-essential-guide_en" target="_blank" rel="noreferrer">查看申根签证指引 ↗</a></article></div>
          <div className="emergency"><strong>紧急情况</strong><p>欧盟通用紧急电话 <b>112</b>。出发前记录保险公司的救援电话、住宿地址及中国驻当地使领馆信息。</p><a href="https://www.fmprc.gov.cn/lsfw/" target="_blank" rel="noreferrer">中国领事服务信息 ↗</a></div>
        </>}
      </div>
      <details className="photo-credits"><summary>旅行照片来源</summary><p>旅行照片来自 Unsplash 与 Pexels；点击可查看摄影者与原图。</p><div>{photoCredits.map(photo => <a key={photo.name} href={photo.url} target="_blank" rel="noreferrer">{photo.name}</a>)}</div></details>
      <footer className="footer">LAKEBOUND · 一份可以慢慢完善的旅行计划 <span>地图 © OpenStreetMap contributors · 天气数据 Open-Meteo</span></footer>
    </main>
    <nav className="bottom-nav" aria-label="手机页面导航">{tabs.map(({ id, label, icon: Icon }) => <button key={id} className={tab === id ? "active" : ""} onClick={() => openTab(id)}><Icon size={20} /><span>{label}</span></button>)}</nav>
  </div>;
}

function PageHead({ kicker, title, desc }: { kicker: string; title: string; desc: string }) {
  const photo = ({ "ROUTE PLANNER": ["/photos/hallstatt.jpg", "From Salzburg, with love"], "BEFORE YOU GO": ["/photos/editorial-flight.jpg", "The journey begins here"], "PACKING LIST": ["/packing-illustration.svg", "Pack light, wander far"], "STYLE NOTES": ["/photos/outfit-lake.jpg", "Scenes to dress for"], "WEATHER WATCH": ["/photos/wolfgangsee.jpg", "A little weather note"], "LOCAL NOTES": ["/photos/editorial-cafe.jpg", "Slow days, local ways"] } as Record<string, string[]>)[kicker];
  return <div className="page-head scrapbook-head"><div className="page-head-copy"><span className="eyebrow">{kicker}</span><h1>{title}</h1><p>{desc}</p><span className="head-handnote">My Europe Journal <span aria-hidden="true">♡</span></span></div><div className="head-scene" aria-hidden="true"><div className="head-photo"><img src={photo[0]} alt="" /><span>{photo[1]} ♡</span></div><div className="head-postmark">EUROPE<br />TRAVEL<br />2027</div><span className="head-leaf">❧</span></div></div>;
}
