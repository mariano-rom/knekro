
import { useState, useEffect } from "react";
import {
  Sun, Moon, LayoutDashboard, ChartNoAxesCombined, Menu, MoreHorizontal,
  Gamepad2, Trophy, Plane, Hash, Tags, Clock, CalendarCheck, Timer,
  ListVideo, CalendarDays,
} from "lucide-react";

const stats = [
  { title: "Juegos Comenzados", key: "TOTAL", icon: Gamepad2, color: "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-300" },
  { title: "Juegos Completados", key: "COMPLETADO", icon: Trophy, color: "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-300" },
  { title: "Vuela Alto", key: "VUELA ALTO", icon: Plane, color: "bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-300" },
  { title: "#AD", key: "#AD", icon: Hash, color: "bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-300" },
];

// Paleta única para mantener el mismo color en gráficos, listas y actividad.
const categoryColors = {
  COMPLETADO: { bar: "bg-blue-500", dot: "bg-blue-500", soft: "bg-blue-50 dark:bg-blue-950/30", pill: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300", hex: "#3b82f6" },
  "VUELA ALTO": { bar: "bg-violet-500", dot: "bg-violet-500", soft: "bg-violet-50 dark:bg-violet-950/30", pill: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300", hex: "#8b5cf6" },
  "#AD": { bar: "bg-orange-500", dot: "bg-orange-500", soft: "bg-orange-50 dark:bg-orange-950/30", pill: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300", hex: "#f97316" },
  "RUN COMPLETA": { bar: "bg-emerald-500", dot: "bg-emerald-500", soft: "bg-emerald-50 dark:bg-emerald-950/30", pill: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300", hex: "#10b981" },
  "RUN A MEDIAS": { bar: "bg-pink-500", dot: "bg-pink-500", soft: "bg-pink-50 dark:bg-pink-950/30", pill: "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300", hex: "#ec4899" },
  EVENTO: { bar: "bg-cyan-500", dot: "bg-cyan-500", soft: "bg-cyan-50 dark:bg-cyan-950/30", pill: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300", hex: "#06b6d4" },
  DEMO: { bar: "bg-amber-500", dot: "bg-amber-500", soft: "bg-amber-50 dark:bg-amber-950/30", pill: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300", hex: "#f59e0b" },
  "EARLY ACCESS": { bar: "bg-indigo-500", dot: "bg-indigo-500", soft: "bg-indigo-50 dark:bg-indigo-950/30", pill: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300", hex: "#6366f1" },
  BETA: { bar: "bg-teal-500", dot: "bg-teal-500", soft: "bg-teal-50 dark:bg-teal-950/30", pill: "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300", hex: "#14b8a6" },
  OJEADITA: { bar: "bg-rose-500", dot: "bg-rose-500", soft: "bg-rose-50 dark:bg-rose-950/30", pill: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300", hex: "#f43f5e" },
  __STARTED: { bar: "bg-sky-500", dot: "bg-sky-500", soft: "bg-sky-50 dark:bg-sky-950/30", pill: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300", hex: "#0ea5e9" },
  __EMPTY: { bar: "bg-slate-400", dot: "bg-slate-400", soft: "bg-slate-50 dark:bg-slate-800/50", pill: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300", hex: "#94a3b8" },
};

const monthNames = ["ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO", "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"];

const formatNumber = (value) => new Intl.NumberFormat("es-ES").format(Number(value) || 0);

const localCoverImage = (imagePath) => imagePath || null;

const handleCoverImageError = (event) => {
  // Si la portada local no existe o no se puede cargar, se mantiene el placeholder.
  event.currentTarget.style.display = "none";
};

const menuItems1 = [
  { label: "Estadísticas por Categoría", icon: Tags, active: false },
  { label: "Horas de Directo", icon: Clock, active: false },
  { label: "Días de Directo", icon: CalendarCheck, active: false },
  { label: "Duración Media", icon: Timer, active: false },
];

const menuItems2 = [
  { label: "Listas Mensuales de Juegos", icon: ListVideo, active: false },
  { label: "Calendario", icon: CalendarDays, active: false },
];


function MockupPage({ activePage, dashboardData, dataLoading, dataError }) {
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(0);
  const panel = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900";
  const muted = "text-sm text-slate-500 dark:text-slate-400";
  const title = "font-bold text-slate-900 dark:text-white";
  const monthLabels = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  const games = dashboardData?.games || [];
  const annual = Object.fromEntries((dashboardData?.annualSummary || []).map(item => [String(item.label).trim().toUpperCase(), Number(item.value) || 0]));
  const rawCalendars = dashboardData?.calendars || {};

  const calendarForMonth = (month) => {
    const raw = rawCalendars[month.toUpperCase()] || [];
    return (Array.isArray(raw) ? raw : []).map((entry, index) => {
      if (entry == null) return { day: index + 1, hours: null, gameName: null };
      if (Array.isArray(entry)) {
        return {
          day: Number(entry[0]) || index + 1,
          hours: entry[1] == null || entry[1] === "" ? null : Number(entry[1]),
          gameName: String(entry[2] ?? "").trim() || null,
        };
      }
      if (typeof entry === "object") {
        const day = Number(entry.day ?? entry.date ?? entry.dia ?? index + 1) || index + 1;
        const rawHours = entry.hours ?? entry.horas ?? entry.value ?? null;
        const gameName = String(entry.gameName ?? entry.game ?? entry.name ?? "").trim() || null;
        return { day, hours: rawHours == null || rawHours === "" ? null : Number(rawHours), gameName, steamAppId: entry.steamAppId ?? null, headerImage: entry.headerImage ?? null };
      }
      return { day: index + 1, hours: Number(entry), gameName: null };
    }).filter(item => Number.isFinite(item.day));
  };

  const monthlyDirect = monthNames.map((month, index) => {
    const entries = calendarForMonth(month);
    const activeDays = entries.filter(item => Number.isFinite(item.hours) && item.hours > 0);
    const hours = activeDays.reduce((sum, item) => sum + item.hours, 0);
    return { month, label: monthLabels[index], entries, activeDays, hours, days: activeDays.length, average: activeDays.length ? hours / activeDays.length : 0 };
  });
  const allDirectDays = monthlyDirect.flatMap(month => month.activeDays.map(day => ({ ...day, month: month.label })));
  const totalHours = monthlyDirect.reduce((sum, month) => sum + month.hours, 0);
  const totalDirectDays = monthlyDirect.reduce((sum, month) => sum + month.days, 0);
  const averageHours = totalDirectDays ? totalHours / totalDirectDays : 0;
  const monthsWithDirect = monthlyDirect.filter(month => month.days > 0);
  const mostHoursMonth = [...monthsWithDirect].sort((a, b) => b.hours - a.hours)[0];
  const leastHoursMonth = [...monthsWithDirect].sort((a, b) => a.hours - b.hours)[0];
  const longestDay = [...allDirectDays].sort((a, b) => b.hours - a.hours)[0];
  const shortestDay = [...allDirectDays].sort((a, b) => a.hours - b.hours)[0];
  const maxHours = Math.max(1, ...monthlyDirect.map(month => month.hours));
  const maxAverage = Math.max(1, ...monthlyDirect.map(month => month.average));

  const categoryDefinitions = [
    { label: "Juegos comenzados", key: "__STARTED" },
    { label: "Juegos completados", key: "COMPLETADO" },
    { label: "Vuela Alto", key: "VUELA ALTO" },
    { label: "#AD", key: "#AD" },
    { label: "Roguelike: run completa", key: "RUN COMPLETA" },
    { label: "Roguelike: run a medias", key: "RUN A MEDIAS" },
    { label: "Eventos", key: "EVENTO" },
    { label: "Demos", key: "DEMO" },
    { label: "Early Access", key: "EARLY ACCESS" },
    { label: "Beta", key: "BETA" },
    { label: "Ojeaditas", key: "OJEADITA" },
    { label: "Sin categoría", key: "__EMPTY" },
  ];
  const categoryCount = (key) => key === "__STARTED"
    ? games.filter(game => game.number != null && game.number !== "").length
    : key === "__EMPTY"
      ? games.filter(game => !String(game.status || "").trim()).length
      : games.filter(game => String(game.status || "").trim().toUpperCase() === key).length;
  const counts = categoryDefinitions.filter(item => !["__STARTED", "__EMPTY"].includes(item.key)).map(item => ({ ...item, count: categoryCount(item.key) }));
  const frequencyCounts = counts.filter(item => !["RUN COMPLETA", "RUN A MEDIAS"].includes(item.key));
  const mostFrequent = [...frequencyCounts].sort((a, b) => b.count - a.count)[0];
  const leastFrequent = [...frequencyCounts].filter(item => item.count > 0).sort((a, b) => a.count - b.count)[0];
  const selectedMonth = monthNames[selectedMonthIndex];
  const selectedMonthGames = games.filter(game => String(game.month || "").trim().toUpperCase() === selectedMonth)
    .sort((a, b) => Number(a.row || 0) - Number(b.row || 0));
  const formatHours = value => `${new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 }).format(value || 0)} h`;
  const formatAverage = value => `${new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 2 }).format(value || 0)} h`;
  const Stat = ({ label, value, note }) => (
    <div className={`${panel} transition-all duration-300 hover:-translate-y-1 hover:shadow-md`}>
      <p className={muted}>{label}</p>
      <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{value ?? "—"}</p>
      {note && <p className="mt-1 text-xs text-slate-400">{note}</p>}
    </div>
  );
  const Header = ({ subtitle }) => (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div><h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{activePage}</h1><p className={`mt-1 ${muted}`}>{subtitle}</p></div>
    </div>
  );
  const MonthSelector = () => (
    <div className="flex flex-wrap gap-2">
      {monthLabels.map((month, index) => <button key={month} onClick={() => setSelectedMonthIndex(index)} className={`rounded-lg px-3 py-2 text-sm font-medium ${selectedMonthIndex === index ? "bg-blue-600 text-white" : "border border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"}`}>{month.slice(0, 3)}</button>)}
    </div>
  );

  if (dataLoading) return <section className="space-y-6"><Header subtitle="Cargando información desde Google Sheets." /><div className={panel}><p className={muted}>Estamos leyendo los datos de la hoja de cálculo…</p></div></section>;
  if (dataError || !dashboardData) return <section className="space-y-6"><Header subtitle="No se han podido cargar los datos." /><div className={panel}><p className="text-sm text-red-500">{dataError || "Datos no disponibles."}</p></div></section>;

  if (activePage === "Estadísticas por Categoría") return (
    <section className="space-y-6">
      <Header subtitle="Distribución de juegos según su categoría y tipo." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Categoría más frecuente" value={mostFrequent?.label || "—"} note={mostFrequent ? `${mostFrequent.count} registros` : ""} />
        <Stat label="Categoría menos frecuente" value={leastFrequent?.label || "—"} note={leastFrequent ? `${leastFrequent.count} registros` : ""} />
        <Stat label="Run completa en roguelike" value={formatNumber(annual["ROGUELIKE RUN COMPLETA"] ?? annual["RUN COMPLETA"])} note="Según el resumen anual" />
        <Stat label="Run incompleta en roguelike" value={formatNumber(annual["ROGUELIKE RUN A MEDIAS"] ?? annual["RUN A MEDIAS"])} note="Según el resumen anual" />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <div className={panel}>
          <h3 className={title}>Juegos por categoría</h3><p className={`mb-6 mt-1 ${muted}`}>Número de apariciones registradas; un juego puede figurar en más de una categoría.</p>
          <div className="space-y-5">
            {counts.map(item => <div key={item.key}>
              <div className="mb-2 flex justify-between gap-3 text-sm"><span className="text-slate-600 dark:text-slate-300">{item.label}</span><span className="font-semibold text-slate-700 dark:text-slate-200">{formatNumber(item.count)}</span></div>
              <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800"><div className={`h-2.5 rounded-full ${categoryColors[item.key]?.bar || categoryColors.__EMPTY.bar}`} style={{ width: `${Math.max(0, item.count / Math.max(1, ...counts.map(x => x.count)) * 100)}%` }} /></div>
            </div>)}
          </div>
        </div>
        <div className={panel}>
          <h3 className={title}>Reparto por categoría</h3><p className={`mt-1 ${muted}`}>Porcentaje sobre el total de registros categorizados.</p>
          <div className="mt-6 space-y-3">
            {counts.map(item => {
              const total = counts.reduce((sum, entry) => sum + entry.count, 0);
              const percent = total ? item.count / total * 100 : 0;
              return <div key={item.key} className="flex items-center gap-3 text-sm"><span className={`h-3 w-3 shrink-0 rounded-sm ${categoryColors[item.key]?.bar || categoryColors.__EMPTY.bar}`} /><span className="min-w-0 flex-1 text-slate-600 dark:text-slate-300">{item.label}</span><span className="text-slate-500 dark:text-slate-400">{percent.toFixed(1).replace(".", ",")}%</span><span className="w-8 text-right font-medium text-slate-700 dark:text-slate-200">{item.count}</span></div>;
            })}
          </div>
        </div>
      </div>
    </section>
  );

  if (activePage === "Horas de Directo") return (
    <section className="space-y-6">
      <Header subtitle="Evolución del tiempo dedicado a los directos." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Horas totales" value={formatHours(totalHours)} />
        <Stat label="Media por mes" value={formatHours(totalHours / 12)} />
        <Stat label="Mes con más horas" value={mostHoursMonth?.label || "—"} note={mostHoursMonth ? formatHours(mostHoursMonth.hours) : ""} />
        <Stat label="Mes con menos horas" value={leastHoursMonth?.label || "—"} note={leastHoursMonth ? formatHours(leastHoursMonth.hours) : ""} />
      </div>
      <div className={panel}>
        <div className="mb-6"><h3 className={title}>Horas de directo por mes</h3></div>
        <div>
          <div className="grid h-52 grid-cols-12 items-end gap-1 border-b border-slate-100 dark:border-slate-800 sm:gap-2">
            {monthlyDirect.map(month => <div key={month.month} className="flex h-full min-w-0 items-end justify-center" title={`${month.label}: ${formatHours(month.hours)}`}><div className="w-full max-w-12 rounded-t-md bg-violet-500 opacity-85" style={{ height: `${month.hours / maxHours * 100}%`, minHeight: month.hours ? "3px" : "0" }} /></div>)}
          </div>
          <div className="mt-2 grid grid-cols-12 gap-1 text-center sm:gap-2">{monthlyDirect.map(month => <span key={month.month} className="text-[9px] text-slate-400 sm:text-xs">{month.label.slice(0, 3)}</span>)}</div>
        </div>
      </div>
      <div className={panel}>
        <h3 className={`${title} mb-4`}>Registro mensual</h3>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs text-slate-400"><tr><th className="pb-3">Mes</th><th className="pb-3 text-right">Horas</th><th className="pb-3 text-right">Variación</th></tr></thead><tbody>{monthlyDirect.map((month, index) => { const previous = monthlyDirect[index - 1]; const change = previous && previous.hours ? (month.hours - previous.hours) / previous.hours * 100 : null; return <tr key={month.month} className="border-t border-slate-100 dark:border-slate-800"><td className="py-3 text-slate-700 dark:text-slate-200">{month.label}</td><td className="py-3 text-right font-medium text-slate-700 dark:text-slate-200">{formatHours(month.hours)}</td><td className="py-3 text-right text-slate-500 dark:text-slate-400">{change == null ? "—" : `${change > 0 ? "+" : ""}${change.toFixed(1).replace(".", ",")}%`}</td></tr>; })}</tbody></table></div>
      </div>
    </section>
  );

  if (activePage === "Días de Directo") return (
    <section className="space-y-6">
      <Header subtitle="Días y horas de emisión a lo largo de los doce meses." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Días con directo" value={formatNumber(totalDirectDays)} />
        <Stat label="Media por mes" value={formatNumber(totalDirectDays / 12)} note="Días de emisión" />
        <Stat label="Mes más activo" value={mostHoursMonth ? `${mostHoursMonth.label} · ${mostHoursMonth.days} días` : "—"} />
      </div>
      <div className={`${panel} flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400`}><span>Duración de cada directo, según los mismos rangos que en «Distribución de duración»</span><div className="flex items-center gap-2"><span>Menos</span>{["bg-emerald-100 dark:bg-emerald-950", "bg-emerald-300 dark:bg-emerald-800", "bg-emerald-500 dark:bg-emerald-600", "bg-emerald-700 dark:bg-emerald-400"].map((shade, index) => <span key={index} className={`h-3 w-3 rounded-sm ${shade}`} />)}<span>Más</span></div></div>
      <div className="grid gap-4 xl:grid-cols-2">
        {monthlyDirect.map(month => {
          const year = 2026;
          const totalDays = new Date(year, monthNames.indexOf(month.month) + 1, 0).getDate();
          const firstWeekday = (new Date(year, monthNames.indexOf(month.month), 1).getDay() + 6) % 7;
          const byDay = new Map(month.activeDays.map(item => [item.day, item.hours]));
          const cells = [...Array(firstWeekday).fill(null), ...Array.from({ length: totalDays }, (_, index) => index + 1)];
          return <div key={month.month} className={panel}>
            <div className="mb-3 flex items-center justify-between"><h3 className={title}>{month.label}</h3><span className="text-xs text-slate-400">{month.days} días · {formatHours(month.hours)}</span></div>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-slate-400">{["L", "M", "X", "J", "V", "S", "D"].map(day => <span key={day}>{day}</span>)}</div>
            <div className="mt-1 grid grid-cols-7 gap-1">{cells.map((day, index) => {
              const hours = day == null ? null : byDay.get(day);
              const intensity = hours > 0 ? (hours < 8 ? 1 : hours < 10 ? 2 : hours < 12 ? 3 : 4) : 0;
              const shades = ["bg-slate-50 dark:bg-slate-800/70", "bg-emerald-100 dark:bg-emerald-950", "bg-emerald-300 dark:bg-emerald-800", "bg-emerald-500 dark:bg-emerald-600", "bg-emerald-700 dark:bg-emerald-400"];
              return <div key={index} className={`relative flex aspect-square items-center justify-center rounded-md text-[10px] ${day == null ? "bg-transparent" : `${shades[intensity]} ${intensity >= 3 ? "text-white" : "text-slate-600 dark:text-slate-300"}`}`}>
                {day != null && <><span className="absolute left-1 top-1 text-[9px] font-medium opacity-80">{day}</span>{hours > 0 && <span className="px-0.5 text-center text-[10px] font-semibold sm:text-xs">{formatHours(hours)}</span>}</>}
              </div>;
            })}</div>
          </div>;
        })}
      </div>
      <div className={panel}><h3 className={`${title} mb-4`}>Resumen por mes</h3><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs text-slate-400"><tr><th className="pb-3">Mes</th><th className="pb-3 text-right">Días con directo</th><th className="pb-3 text-right">Duración media</th></tr></thead><tbody>{monthlyDirect.map(month => <tr key={month.month} className="border-t border-slate-100 dark:border-slate-800"><td className="py-3 text-slate-700 dark:text-slate-200">{month.label}</td><td className="py-3 text-right text-slate-600 dark:text-slate-300">{month.days}</td><td className="py-3 text-right text-slate-600 dark:text-slate-300">{formatAverage(month.average)}</td></tr>)}</tbody></table></div></div>
    </section>
  );

  if (activePage === "Duración Media") {
    const ranges = [{ label: "Menos de 8 h", min: 0, max: 8 }, { label: "8–10 h", min: 8, max: 10 }, { label: "10–12 h", min: 10, max: 12 }, { label: "Más de 12 h", min: 12, max: Infinity }];
    const rangeCounts = ranges.map(range => ({ ...range, count: allDirectDays.filter(day => day.hours >= range.min && day.hours < range.max).length }));
    const maxRange = Math.max(1, ...rangeCounts.map(range => range.count));
    return <section className="space-y-6">
      <Header subtitle="Duración habitual de los directos y evolución a lo largo del año." />
      <div className="grid gap-4 sm:grid-cols-3"><Stat label="Duración media" value={formatAverage(averageHours)} note="Por día con directo" /><Stat label="Directo más largo" value={longestDay ? formatHours(longestDay.hours) : "—"} note={longestDay ? `${longestDay.day} de ${longestDay.month}` : ""} /><Stat label="Directo más corto" value={shortestDay ? formatHours(shortestDay.hours) : "—"} note={shortestDay ? `${shortestDay.day} de ${shortestDay.month}` : ""} /></div>
      <div className="grid gap-5 xl:grid-cols-3">
        <div className={`${panel} xl:col-span-2`}><h3 className={title}>Duración media por mes</h3><p className={`mb-6 mt-1 ${muted}`}>Horas por día con directo</p><div className="relative"><div className="grid h-52 grid-cols-12 items-end gap-1 border-b border-slate-100 dark:border-slate-800 sm:gap-2">{monthlyDirect.map(month => <div key={month.month} className="flex h-full min-w-0 items-end justify-center" title={`${month.label}: ${formatAverage(month.average)}`}><div className="w-full max-w-12 rounded-t-md bg-emerald-500 opacity-85" style={{ height: `${month.average / maxAverage * 100}%`, minHeight: month.average ? "3px" : "0" }} /></div>)}</div><div className="pointer-events-none absolute left-0 right-0 z-10 border-t-2 border-dashed border-orange-500" style={{ top: `${(1 - averageHours / maxAverage) * 100}%` }} /><span className="pointer-events-none absolute right-0 z-20 -translate-y-full rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-semibold text-orange-600 dark:bg-slate-900/90 sm:text-[10px]" style={{ top: `${(1 - averageHours / maxAverage) * 100}%` }}>Media {formatAverage(averageHours)}</span></div><div className="mt-2 grid grid-cols-12 gap-1 text-center sm:gap-2">{monthlyDirect.map(month => <span key={month.month} className="text-[9px] text-slate-400 sm:text-xs">{month.label.slice(0, 3)}</span>)}</div></div>
        <div className={panel}><h3 className={title}>Distribución de duración</h3><p className={`mt-1 ${muted}`}>Número de días por rango</p>{rangeCounts.map((range, index) => <div key={range.label} className="mt-5"><div className="mb-2 flex justify-between gap-2 text-xs text-slate-500 dark:text-slate-400"><span>{range.label}</span><span>{range.count}</span></div><div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800"><div className={`h-2 rounded-full ${["bg-emerald-100 dark:bg-emerald-950", "bg-emerald-300 dark:bg-emerald-800", "bg-emerald-500 dark:bg-emerald-600", "bg-emerald-700 dark:bg-emerald-400"][index]}`} style={{ width: `${range.count / maxRange * 100}%` }} /></div></div>)}</div>
      </div>
    </section>;
  }

  if (activePage === "Listas Mensuales de Juegos") return (
    <section className="space-y-6">
      <Header subtitle="Explora los juegos registrados en cada mes y sus categorías." />
      <MonthSelector />
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categoryDefinitions.map(category => {
          const categoryGames = selectedMonthGames.filter(game => category.key === "__STARTED" ? game.number != null && game.number !== "" : category.key === "__EMPTY" ? !String(game.status || "").trim() : String(game.status || "").trim().toUpperCase() === category.key);
          const expanded = expandedCategory === category.key;
          const palette = categoryColors[category.key] || categoryColors.__EMPTY;
          return <div key={category.key} className={`${panel} h-fit border-l-4 ${palette.soft}`} style={{ borderLeftColor: palette.hex }}>
            <button type="button" onClick={() => setExpandedCategory(current => current === category.key ? null : category.key)} aria-expanded={expanded} className="flex w-full items-center justify-between gap-3 text-left">
              <span className="min-w-0"><span className={`block text-sm font-bold ${title}`}>{category.label}</span><span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${palette.pill}`}>{categoryGames.length} {categoryGames.length === 1 ? "juego" : "juegos"}</span></span>
              <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[22px] font-semibold leading-none transition-transform ${palette.pill} ${expanded ? "rotate-45" : ""}`} aria-hidden="true">+</span>
            </button>
            {expanded && <div className="mt-4 space-y-2">{categoryGames.length ? categoryGames.map((game, index) => <div key={`${game.row}-${game.name}-${index}`} className="flex items-center gap-3 rounded-lg bg-white/80 p-3 dark:bg-slate-900/70"><div className={`relative flex h-10 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg text-xs ${palette.pill}`}>🎮{localCoverImage(game.headerImage) && <img src={localCoverImage(game.headerImage)} alt={`Portada de ${game.name || "juego"}`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" onError={handleCoverImageError} />}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{game.name || "Juego sin nombre"}</p><p className="mt-1 text-xs text-slate-400">{String(game.status || "Sin categoría")}</p></div></div>) : <p className="py-2 text-sm text-slate-400">No hay registros en esta categoría.</p>}</div>}
          </div>;
        })}
      </div>
    </section>
  );

  if (activePage === "Calendario") {
    const calendarEntries = calendarForMonth(monthNames[selectedMonthIndex]);
    const firstWeekday = (new Date(2026, selectedMonthIndex, 1).getDay() + 6) % 7;
    const weekdayLabels = ["L", "M", "X", "J", "V", "S", "D"];

    return (
      <section className="space-y-6">
        <Header subtitle="Aquí aparece lo más jugado de cada stream. Solo están disponibles las portadas de los juegos de Steam" />
        <MonthSelector />
        <div className={panel}>
          <div className="mb-4">
            <h3 className={title}>{monthLabels[selectedMonthIndex]} 2026</h3>
          </div>
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {weekdayLabels.map(day => (
              <div key={day} className="py-2 text-center text-xs font-semibold text-slate-400">{day}</div>
            ))}
            {Array.from({ length: firstWeekday }, (_, index) => (
              <div key={`empty-${index}`} aria-hidden="true" />
            ))}
            {calendarEntries.map(entry => (
              <div key={entry.day} className="min-h-[82px] rounded-lg border border-slate-100 bg-slate-50/70 p-1.5 dark:border-slate-800 dark:bg-slate-800/40 sm:min-h-[108px] sm:p-2">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{entry.day}</div>
                {entry.gameName && <>{localCoverImage(entry.headerImage) && <img src={localCoverImage(entry.headerImage)} alt={`Portada de ${entry.gameName}`} loading="lazy" className="mt-1 h-9 w-full rounded object-cover sm:h-11" onError={handleCoverImageError} />}<div className="mt-1 line-clamp-2 text-[10px] font-medium leading-tight text-slate-700 dark:text-slate-200 sm:text-xs">{entry.gameName}</div></>}
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return <section className={panel}><h1 className={title}>{activePage}</h1><p className={`mt-2 ${muted}`}>Sección no disponible.</p></section>;
}
function App() {
  // CONFIGURACIÓN DEL TEMA
  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) return savedTheme === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const toggleTheme = () => setDarkMode(previous => !previous);
  const [activePage, setActivePage] = useState("Resumen general");
  const [dashboardData, setDashboardData] = useState(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadDashboardData = async () => {
      try {
        setDataLoading(true);
        setDataError("");
        const response = await fetch("/.netlify/functions/sheets");
        if (!response.ok) throw new Error(`Error HTTP ${response.status}`);
        const result = await response.json();
        if (!result.ok) throw new Error(result.error || "No se pudieron leer los datos de Google Sheets.");
        if (!cancelled) setDashboardData(result);
      } catch (error) {
        if (!cancelled) setDataError(error.message || "No se pudo conectar con Google Sheets.");
      } finally {
        if (!cancelled) setDataLoading(false);
      }
    };

    loadDashboardData();
    return () => { cancelled = true; };
  }, []);

  const summaryValues = Object.fromEntries(
    (dashboardData?.annualSummary || []).map(item => [String(item.label).toUpperCase(), item.value])
  );
  const monthlyComparison = monthNames.map(month => {
    const monthGames = (dashboardData?.games || []).filter(game => String(game.month).toUpperCase() === month);
    return {
      month,
      completed: monthGames.filter(game => String(game.status).trim().toUpperCase() === "COMPLETADO").length,
      abandoned: monthGames.filter(game => String(game.status).trim().toUpperCase() === "VUELA ALTO").length,
    };
  });
  const maxMonthlyTotal = Math.max(1, ...monthlyComparison.map(item => item.completed + item.abandoned));
  const recentActivity = [...(dashboardData?.games || [])]
    .sort((a, b) => monthNames.indexOf(String(b.month).toUpperCase()) - monthNames.indexOf(String(a.month).toUpperCase()) || Number(b.row || 0) - Number(a.row || 0))
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">

      {/* SIDEBAR */}
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 flex-col border-r border-slate-200 bg-white transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-7 dark:border-slate-800">
          <div className="flex h-9 w-9 items-center justify-center">
            <img src="/tab/Excelge.png" alt="" className="h-9 w-9 object-contain" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Excel Knekro</span>
        </div>

        <div className="flex-1 px-4 py-7">
          <button
            onClick={() => setActivePage("Resumen general")}
            aria-current={activePage === "Resumen general" ? "page" : undefined}
            className={`mb-7 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors duration-200 ${
              activePage === "Resumen general"
                ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <LayoutDashboard size={19} />
            Resumen General
          </button>
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Estadísticas</p>
          <nav className="space-y-1">
            {menuItems1.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  onClick={() => setActivePage(item.label)}
                  aria-current={activePage === item.label ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors duration-200 ${
                    activePage === item.label
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </button>
              );
            })}
          </nav><br></br>
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Seguimiento Mensual</p>
          <nav className="space-y-1">
            {menuItems2.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  onClick={() => setActivePage(item.label)}
                  aria-current={activePage === item.label ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors duration-200 ${
                    activePage === item.label
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        

        <div className="border-t border-slate-100 p-4 dark:border-slate-800">
          <p className="px-3 text-xs text-slate-400">Excel Knekro</p>
        </div>
      </aside>

      {/* MAIN */}
      <main className="lg:ml-64">

        {/* HEADER */}
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-md transition-colors duration-300 dark:border-slate-800 dark:bg-slate-950/90 sm:px-8">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden">
              <Menu size={22} />
            </button>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Hola knekrer</h2>
              <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">Te presento el excel hecho web para que los malitos podáis verlo de forma más sencilla</p>
            </div>
          </div>

          <div className="flex items-center gap-3">

            {/* CAMBIAR TEMA */}
            <button onClick={toggleTheme} aria-label={darkMode ? "Activar modo claro" : "Activar modo oscuro"} title={darkMode ? "Activar modo claro" : "Activar modo oscuro"} className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition-all duration-300 hover:bg-slate-100 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-yellow-400 dark:hover:bg-slate-700">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </header>

        {/* CONTENT */}
        <div className="mx-auto max-w-7xl space-y-8 p-5 transition-colors duration-300 sm:p-8">

          {activePage === "Resumen general" ? (
            <>
          {/* TITLE */}
          <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Resumen General</h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Las estadísticas más importantes que todo knekrer necesita conocer.</p>
            </div>
          </section>

          {/* STATS */}
          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.title}</p>
                    <div className={`rounded-xl p-2.5 ${stat.color}`}>
                      <Icon size={20} />
                    </div>
                  </div>
                  <div className="mt-5 flex items-end justify-between">
                    <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                      {dataLoading ? "…" : dataError ? "—" : formatNumber(summaryValues[stat.key])}
                    </h3>
                  </div>
                </div>
              );
            })}
          </section>

          {/* CHART AND ACTIVITY */}
          <section className="grid gap-5 xl:grid-cols-3">

            {/* GRÁFICO */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">Relacion Completados-Vuela Alto</h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Comparativa Mensual</p>
                </div>
                <button className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 dark:hover:bg-slate-800">
                  <MoreHorizontal size={21} />
                </button>
              </div>

              <div className="mt-8 flex h-56 items-end justify-around gap-3 border-b border-slate-100 px-2 dark:border-slate-800">
                {monthlyComparison.map((item, i) => {
                  const total = item.completed + item.abandoned;
                  const barHeight = total ? (total / maxMonthlyTotal) * 100 : 0;
                  return (
                    <div key={item.month} className="group flex h-full flex-1 items-end justify-center" title={`${monthNames[i]}: ${item.completed} completados · ${item.abandoned} Vuela Alto`}>
                      <div className="flex w-full max-w-10 flex-col-reverse overflow-hidden rounded-t-md transition-all duration-300" style={{ height: `${barHeight}%` }}>
                        {item.completed > 0 && <div className="w-full bg-blue-500" style={{ height: `${(item.completed / total) * 100}%` }} />}
                        {item.abandoned > 0 && <div className="w-full bg-violet-500" style={{ height: `${(item.abandoned / total) * 100}%` }} />}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex justify-between text-xs text-slate-400 dark:text-slate-500">
                {["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"].map((month) => (
                  <span key={month}>{month}</span>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-5 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-blue-500" />Completados</span>
                <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-violet-500" />Vuela Alto</span>
              </div>
            </div>

            {/* ACTIVIDAD RECIENTE */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-bold text-slate-900 dark:text-white">Actividad Reciente</h3>

              <div className="mt-6 space-y-5">
                {dataLoading ? (
                  <p className="text-sm text-slate-400">Cargando actividad…</p>
                ) : dataError ? (
                  <p className="text-sm text-slate-400">Actividad no disponible.</p>
                ) : recentActivity.length === 0 ? (
                  <p className="text-sm text-slate-400">Todavía no hay registros.</p>
                ) : recentActivity.map((item, index) => {
                  const status = String(item.status || "").trim();
                  const colorKey = status ? status.toUpperCase() : (item.number != null ? "__STARTED" : "__EMPTY");
                  const color = categoryColors[colorKey]?.dot || categoryColors.__EMPTY.dot;
                  return (
                    <div key={`${item.month}-${item.row}-${item.name}-${index}`} className="flex gap-3">
                      <div className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${color}`} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{item.name || "Juego sin nombre"}</p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{status || (item.number != null ? "Juego comenzado" : "Registro sin categoría")}</p>
                        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{String(item.month || "").toLowerCase()}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
            </>
          ) : (
            <MockupPage activePage={activePage} dashboardData={dashboardData} dataLoading={dataLoading} dataError={dataError} />
          )}

          {/* FOOTER */}
          <footer className="pb-4 text-center text-xs text-slate-400 transition-colors dark:text-slate-600">
            © 2026 maroga22. Ningún derecho reservado.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
