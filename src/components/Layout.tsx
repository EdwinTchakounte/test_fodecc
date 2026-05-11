import { NavLink, Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-line">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-accent text-white grid place-items-center text-xs font-bold">F</div>
            <span className="font-semibold tracking-tight">FODECC</span>
          </div>
          <nav className="hidden sm:flex items-center gap-1 text-sm">
            <NavItem to="/">Campagnes</NavItem>
            <NavItem to="/sources">Sources</NavItem>
            <NavItem to="/parametres">Paramètres</NavItem>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6">
        <Outlet />
      </main>

      <nav className="sm:hidden sticky bottom-0 bg-white border-t border-line">
        <div className="grid grid-cols-3 text-xs">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `py-3 text-center ${isActive ? "text-accent font-medium" : "text-muted"}`
            }
          >
            Campagnes
          </NavLink>
          <NavLink
            to="/sources"
            className={({ isActive }) =>
              `py-3 text-center ${isActive ? "text-accent font-medium" : "text-muted"}`
            }
          >
            Sources
          </NavLink>
          <NavLink
            to="/parametres"
            className={({ isActive }) =>
              `py-3 text-center ${isActive ? "text-accent font-medium" : "text-muted"}`
            }
          >
            Paramètres
          </NavLink>
        </div>
      </nav>
    </div>
  );
}

function NavItem({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        `px-3 py-1.5 rounded-md ${isActive ? "bg-accentSoft text-accent" : "text-muted hover:text-ink"}`
      }
    >
      {children}
    </NavLink>
  );
}
