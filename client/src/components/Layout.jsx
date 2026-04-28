import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const linkClass = ({ isActive }) =>
  `block rounded-lg px-3 py-2 text-sm ${
    isActive ? "bg-primary/20 text-primary" : "text-slate-300 hover:bg-slate-800"
  }`;

const Layout = ({ children }) => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-7xl">
        <aside className="hidden min-h-screen w-64 border-r border-slate-800 p-4 md:block">
          <Link to="/" className="mb-8 block text-xl font-semibold text-primary">
            Cognitive AI
          </Link>
          <nav className="space-y-2">
            <NavLink to="/" className={linkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/archive" className={linkClass}>
              Meeting Archive
            </NavLink>
            <NavLink to="/settings" className={linkClass}>
              Settings
            </NavLink>
          </nav>
        </aside>
        <main className="w-full p-4 md:p-6">
          <header className="mb-4 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-3">
            <div>
              <p className="text-sm text-slate-400">Command Center</p>
              <h1 className="text-lg font-semibold">Welcome, {user?.name || "User"}</h1>
            </div>
            <span className="rounded-lg bg-slate-800 px-3 py-2 text-sm text-slate-300">Direct Access Mode</span>
          </header>
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
