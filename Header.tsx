import { GraduationCap, LogOut, Shield, Award, Terminal, User as UserIcon } from "lucide-react";
import { User } from "../types";

interface HeaderProps {
  user: User | null;
  activeView: string;
  onSetView: (view: string) => void;
  onLogout: () => void;
}

export default function Header({ user, activeView, onSetView, onLogout }: HeaderProps) {
  // Simple experience threshold bar calculation (e.g. 200 EXP per level)
  const currentLevelExp = user ? user.exp % 200 : 0;
  const expProgressPercent = Math.min((currentLevelExp / 200) * 100, 100);

  return (
    <header id="main-header" className="sticky top-0 z-40 w-full border-b border-gray-800 bg-cyber-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Futuristic Brand Logo */}
        <div 
          id="brand-logo"
          onClick={() => onSetView(user ? "lessons" : "exhibition")} 
          className="flex cursor-pointer items-center gap-3 transition-transform hover:scale-102"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500 to-pink-500 text-white shadow-lg shadow-cyan-500/20">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight text-white flex items-center gap-1">
              Future <span className="bg-gradient-to-r from-cyan-400 to-pink-500 bg-clip-text text-transparent font-extrabold">coders</span>
            </h1>
            <p className="font-mono text-[9px] uppercase tracking-wider text-cyan-400">Easy-to-Understand Academy</p>
          </div>
        </div>

        {/* Dynamic Nav Controls */}
        <nav className="hidden md:flex items-center gap-6">
          {!user ? (
            <button
              id="nav-exhibition"
              onClick={() => onSetView("exhibition")}
              className={`font-display text-sm font-medium tracking-wide transition-colors hover:text-cyan-400 cursor-pointer ${
                activeView === "exhibition" ? "text-cyan-400 font-bold" : "text-gray-300"
              }`}
            >
              Public Exhibition
            </button>
          ) : (
            <>
              <button
                id="nav-lessons"
                onClick={() => onSetView("lessons")}
                className={`font-display text-sm font-medium tracking-wide transition-colors hover:text-cyan-400 cursor-pointer ${
                  activeView === "lessons" || activeView === "lesson-detail" ? "text-cyan-400 font-bold" : "text-gray-300"
                }`}
              >
                Lessons Catalog
              </button>
              
              <button
                id="nav-playground"
                onClick={() => onSetView("playground")}
                className={`font-display text-sm font-medium tracking-wide transition-colors hover:text-cyan-400 cursor-pointer ${
                  activeView === "playground" ? "text-cyan-400 font-bold" : "text-gray-300"
                }`}
              >
                Sandbox Playground
              </button>

              <button
                id="nav-student-dashboard"
                onClick={() => onSetView("student-dashboard")}
                className={`font-display text-sm font-medium tracking-wide transition-colors hover:text-cyan-400 cursor-pointer ${
                  activeView === "student-dashboard" ? "text-cyan-400 font-bold" : "text-gray-300"
                }`}
              >
                My Dashboard
              </button>
            </>
          )}
        </nav>

        {/* User Telemetry & Auth info */}
        <div className="flex items-center gap-3">
          {/* ALWAYS VISIBLE ADMIN PORTAL SHORTCUT BUTTON FOR MAXIMUM DISCOVERABILITY */}
          {user && (user.role === "admin" || user.role === "superadmin") ? (
            <button
              id="header-admin-backend-btn"
              onClick={() => onSetView("admin")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold font-mono uppercase tracking-wider transition-all border cursor-pointer ${
                activeView === "admin"
                  ? "bg-pink-500 text-white border-pink-400 shadow-lg shadow-pink-500/20"
                  : "bg-pink-950/40 text-pink-400 border-pink-800/60 hover:bg-pink-900/30 hover:text-pink-300"
              }`}
            >
              <Shield className="h-3.5 w-3.5 text-pink-500 animate-pulse" />
              <span>Admin Backend</span>
            </button>
          ) : (
            <button
              id="header-admin-gate-btn"
              onClick={() => onSetView("admin-gate")}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold font-mono tracking-wider transition-all border cursor-pointer ${
                activeView === "admin-gate"
                  ? "bg-pink-500 text-white border-pink-400 shadow-lg shadow-pink-500/20"
                  : "bg-pink-950/20 text-pink-400/90 border-pink-900/40 hover:bg-pink-950/40 hover:text-pink-300 hover:border-pink-500/50"
              }`}
              title="Admin Secure Command Portal"
            >
              <Shield className="h-3.5 w-3.5 text-pink-500" />
              <span>Admin Portal</span>
            </button>
          )}

          {user ? (
            <div className="flex items-center gap-3">
              {/* Level & XP system */}
              <div className="hidden sm:flex flex-col items-end gap-1 font-mono">
                <div className="flex items-center gap-1 text-xs font-bold text-gray-200">
                  <Award className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Level {user.level}</span>
                  <span className="text-[10px] text-gray-400">({user.exp} EXP)</span>
                </div>
                <div className="h-1.5 w-32 rounded-full bg-gray-800 overflow-hidden border border-gray-700">
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-400 to-cyan-500 transition-all duration-500"
                    style={{ width: `${expProgressPercent}%` }}
                  />
                </div>
              </div>

              {/* Profile Card & Log Out */}
              <div className="flex items-center gap-3 pl-3 border-l border-gray-800">
                <div className="flex flex-col items-start">
                  <span className="font-display text-xs font-bold text-white max-w-[100px] truncate">
                    {user.username}
                  </span>
                  <span className={`font-mono text-[8px] uppercase tracking-widest px-1 py-0.5 rounded-md font-bold ${
                    user.role === "superadmin" 
                      ? "bg-pink-950/40 text-pink-400 border border-pink-900/50" 
                      : user.role === "admin" 
                        ? "bg-purple-950/40 text-purple-400 border border-purple-900/50" 
                        : "bg-cyan-950/40 text-cyan-400 border border-cyan-900/50"
                  }`}>
                    {user.role === "superadmin" ? "S-ADMIN" : user.role === "admin" ? "ADMIN" : "CADET"}
                  </span>
                </div>

                <button
                  id="header-logout-btn"
                  onClick={onLogout}
                  title="Abandone Station (Log out)"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-800 text-gray-400 hover:text-red-400 hover:border-red-950 hover:bg-red-950/10 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <button
              id="header-login-btn"
              onClick={() => onSetView("login")}
              className="flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 font-display text-sm font-bold text-white shadow-lg shadow-cyan-600/20 hover:bg-cyan-500 transition-colors cursor-pointer"
            >
              <UserIcon className="h-4 w-4" />
              Sign In
            </button>
          )}
        </div>

      </div>
    </header>
  );
}
