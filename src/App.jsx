
import { useState, useEffect } from "react";
import {
  Sun, Moon, LayoutDashboard, Users, ShoppingCart,
  ChartNoAxesCombined, Search, Menu, ArrowUpRight,
  ArrowDownRight, MoreHorizontal, CalendarDays,
} from "lucide-react";

const stats = [
  { title: "Juegos Comenzados", value: "24.680 €", icon: ShoppingCart, color: "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-300" },
  { title: "Juegos Completados", value: "8.549", icon: Users, color: "bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-300" },
  { title: "Vuela Alto", value: "1.249", icon: ChartNoAxesCombined, color: "bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-300" },
  { title: "#AD", value: "3.672", icon: ShoppingCart, color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300" },
];

const menuItems1 = [
  { label: "Estadísticas por Categoría", icon: Users, active: false },
  { label: "Horas de Directo", icon: ShoppingCart, active: false },
  { label: "Días de Directo", icon: ChartNoAxesCombined, active: false },
  { label: "Duración Media", icon: ChartNoAxesCombined, active: false },
  { label: "Días Currados", icon: ChartNoAxesCombined, active: false },
];

const menuItems2 = [
  { label: "Listas Mensuales de Juegos", icon: LayoutDashboard, active: false },
  { label: "Calendario", icon: Users, active: false },
];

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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">

      {/* SIDEBAR */}
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 flex-col border-r border-slate-200 bg-white transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-7 dark:border-slate-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
            <ChartNoAxesCombined size={21} />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Excel Knekro</span>
        </div>

        <div className="flex-1 px-4 py-7">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Resumen General</p><br></br>
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Estadísticas</p>
          <nav className="space-y-1">
            {menuItems1.map((item) => {
              const Icon = item.icon;
              return (
                <a key={item.label} href="#" className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors duration-200 ${item.active ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"}`}>
                  <Icon size={19} />
                  {item.label}
                </a>
              );
            })}
          </nav><br></br>
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Seguimiento Mensual</p>
          <nav className="space-y-1">
            {menuItems2.map((item) => {
              const Icon = item.icon;
              return (
                <a key={item.label} href="#" className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors duration-200 ${item.active ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"}`}>
                  <Icon size={19} />
                  {item.label}
                </a>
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
            {/* BUSCADOR */}
            <div className="hidden items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 transition-colors dark:bg-slate-800 md:flex">
              <Search size={17} className="text-slate-400" />
              <input placeholder="Buscar..." className="w-36 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white" />
            </div>

            {/* CAMBIAR TEMA */}
            <button onClick={toggleTheme} aria-label={darkMode ? "Activar modo claro" : "Activar modo oscuro"} title={darkMode ? "Activar modo claro" : "Activar modo oscuro"} className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition-all duration-300 hover:bg-slate-100 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-yellow-400 dark:hover:bg-slate-700">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </header>

        {/* CONTENT */}
        <div className="mx-auto max-w-7xl space-y-8 p-5 transition-colors duration-300 sm:p-8">

          {/* TITLE */}
          <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Resumen general</h1>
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
                    <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{stat.value}</h3>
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
                {[35, 55, 42, 75, 58, 90, 68, 100, 72, 85, 65, 95].map((height, i) => (
                  <div key={i} className="group flex h-full flex-1 items-end">
                    <div style={{ height: `${height}%` }} className="w-full rounded-t-md bg-blue-100 transition-all duration-300 group-hover:bg-blue-600 dark:bg-blue-900 dark:group-hover:bg-blue-500" />
                  </div>
                ))}
              </div>

              <div className="mt-3 flex justify-between text-xs text-slate-400 dark:text-slate-500">
                {["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"].map((month) => (
                  <span key={month}>{month}</span>
                ))}
              </div>
            </div>

            {/* ACTIVIDAD RECIENTE */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-bold text-slate-900 dark:text-white">Actividad Reciente</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Últimos Juegos Comenzados</p>

              <div className="mt-6 space-y-6">
                {[
                  { title: "juego 1", desc: "Completado", time: "Hace 5 min", color: "bg-blue-500" },
                  { title: "juego 2", desc: "Run Completa", time: "Hace 10 min", color: "bg-emerald-500" },
                  { title: "juego 3", desc: "Vuela Alto", time: "Hace 15 min", color: "bg-violet-500" },
                  { title: "juego 4", desc: "#AD", time: "Hace 20 min", color: "bg-orange-500" },
                ].map((item) => (
                  <div key={item.title} className="flex gap-3">
                    <div className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${item.color}`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.title}</p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                      <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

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
