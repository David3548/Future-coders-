import React, { useState, useEffect } from "react";
import { 
  User as UserIcon, 
  Mail, 
  Phone, 
  Award, 
  BookOpen, 
  CheckCircle, 
  Clock, 
  ArrowRight, 
  MessageSquare, 
  AlertCircle,
  HelpCircle, 
  PlusCircle, 
  TrendingUp, 
  LayoutDashboard,
  RefreshCw,
  Terminal,
  ShieldAlert
} from "lucide-react";
import { User, Lesson } from "../types";

interface StudentDashboardProps {
  user: User;
  lessons: Lesson[];
  onSelectLesson: (lesson: Lesson) => void;
  onStartOnboarding: () => void;
}

export default function StudentDashboard({ 
  user, 
  lessons, 
  onSelectLesson,
  onStartOnboarding 
}: StudentDashboardProps) {
  const [tickets, setTickets] = useState<any[]>([]);
  const [isSubmitTicketOpen, setIsSubmitTicketOpen] = useState(false);
  const [ticketCategory, setTicketCategory] = useState("Lesson Question");
  const [ticketTitle, setTicketTitle] = useState("");
  const [ticketDescription, setTicketDescription] = useState("");
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoadingTickets, setIsLoadingTickets] = useState(false);

  // Fetch student's own support tickets
  const loadStudentTickets = async () => {
    setIsLoadingTickets(true);
    try {
      const token = localStorage.getItem("nova_token");
      if (!token) return;
      const res = await fetch("/api/tickets/user", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch (err) {
      console.error("Failed to load user tickets", err);
    } finally {
      setIsLoadingTickets(false);
    }
  };

  useEffect(() => {
    loadStudentTickets();
  }, [user]);

  // Handle support ticket creation
  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketTitle.trim() || !ticketDescription.trim()) return;

    setIsSubmittingTicket(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: ticketTitle,
          category: ticketCategory,
          description: ticketDescription,
          username: user.username,
          userId: user.id
        })
      });

      if (res.ok) {
        setSuccessMessage("Support transmission broadcasted successfully to David.");
        setTicketTitle("");
        setTicketDescription("");
        setTimeout(() => {
          setIsSubmitTicketOpen(false);
          setSuccessMessage(null);
        }, 2000);
        loadStudentTickets(); // Refresh
      } else {
        const errData = await res.json();
        setErrorMessage(errData.error || "Failed to broadcast assistance request.");
      }
    } catch (err) {
      setErrorMessage("Uplink failed. Please verify connection and retry.");
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  // Compute stats
  const completedCount = user.completedLessons?.length || 0;
  const totalCount = lessons.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const nextLevelExpNeeded = 200 - (user.exp % 200);
  const expProgressPercent = Math.min(((user.exp % 200) / 200) * 100, 100);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fade-in">
      
      {/* Dashboard Welcome Header Card */}
      <div className="relative rounded-3xl border border-gray-800 bg-cyber-card p-6 sm:p-8 shadow-xl overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-cyan-500/5 to-pink-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-pink-500 p-0.5 flex items-center justify-center shadow-lg shadow-cyan-500/25">
              <div className="h-full w-full bg-gray-950 rounded-[14px] flex items-center justify-center text-white font-black text-xl font-mono">
                {user.username.slice(0, 2).toUpperCase()}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-2xl font-black text-white">Cadet Command Center</h2>
                <span className="text-[10px] font-mono bg-cyan-950/40 text-cyan-400 border border-cyan-900/40 px-2.5 py-0.5 rounded-full uppercase font-bold tracking-wider">
                  Active Status
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Subspace Node Mapped: <span className="font-mono font-semibold">@{user.username}</span> • Mapped on {new Date(user.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onStartOnboarding}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-950/25 text-purple-400 border border-purple-900/40 hover:bg-purple-950/50 text-xs font-mono font-bold transition-all cursor-pointer"
            >
              <HelpCircle className="h-4 w-4" />
              Relaunch Onboarding Tour
            </button>
            <button
              onClick={() => setIsSubmitTicketOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-mono font-bold transition-all shadow-md shadow-pink-600/10 cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              File Assistance Ticket
            </button>
          </div>
        </div>

        {/* Level and Telemetry bar */}
        <div className="mt-8 pt-6 border-t border-gray-900 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-2">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-gray-400 flex items-center gap-1.5 font-bold uppercase tracking-wide">
                <Award className="h-4 w-4 text-yellow-500" />
                Rank Level Standing: Level {user.level}
              </span>
              <span className="text-cyan-400 font-bold">{user.exp % 200} / 200 EXP ({nextLevelExpNeeded} EXP to Next Level)</span>
            </div>
            <div className="h-2.5 w-full bg-gray-950 border border-gray-900 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-cyan-400 to-pink-500 rounded-full transition-all duration-500 shadow-inner"
                style={{ width: `${expProgressPercent}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between bg-gray-950/40 border border-gray-900 rounded-2xl px-5 py-3 font-mono text-xs">
            <div className="space-y-0.5">
              <span className="text-gray-500 block text-[10px] uppercase font-bold tracking-wider">Subspace Network Link</span>
              <span className="text-green-400 font-bold flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" /> Established
              </span>
            </div>
            <div className="text-right">
              <span className="text-gray-500 block text-[10px] uppercase font-bold tracking-wider">Total Experience</span>
              <span className="text-white font-extrabold">{user.exp} EXP</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Mission Completion Rate */}
        <div className="bg-cyber-card border border-gray-800 p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] text-gray-500 uppercase tracking-wider font-bold">Missions Mapped</span>
              <h4 className="text-3xl font-extrabold font-display text-white mt-1">{completedCount} / {totalCount}</h4>
            </div>
            <div className="h-10 w-10 rounded-xl bg-cyan-950/40 border border-cyan-900/50 flex items-center justify-center text-cyan-400">
              <BookOpen className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-900/60 flex items-center justify-between text-xs font-mono">
            <span className="text-gray-400">Completion Ratio:</span>
            <span className="text-cyan-400 font-bold">{completionRate}%</span>
          </div>
        </div>

        {/* Level Standing Medal */}
        <div className="bg-cyber-card border border-gray-800 p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] text-gray-500 uppercase tracking-wider font-bold">Cadet Ranking</span>
              <h4 className="text-2xl font-black font-display text-white mt-1">
                {user.level >= 15 ? "Fleet Admiral" : user.level >= 8 ? "Senior Commander" : user.level >= 4 ? "Star Officer" : "Space Cadet"}
              </h4>
            </div>
            <div className="h-10 w-10 rounded-xl bg-pink-950/40 border border-pink-900/50 flex items-center justify-center text-pink-400">
              <Award className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-900/60 flex items-center justify-between text-xs font-mono">
            <span className="text-gray-400">Standing Tier:</span>
            <span className="text-pink-400 font-bold">Level {user.level}</span>
          </div>
        </div>

        {/* Contact Coordinates */}
        <div className="bg-cyber-card border border-gray-800 p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] text-gray-500 uppercase tracking-wider font-bold">Personal Phone</span>
              <h4 className="text-sm font-semibold font-mono text-gray-200 mt-2 truncate max-w-[160px]">{user.phone || "Not Set"}</h4>
            </div>
            <div className="h-10 w-10 rounded-xl bg-purple-950/40 border border-purple-900/50 flex items-center justify-center text-purple-400">
              <Phone className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-900/60 flex items-center justify-between text-xs font-mono">
            <span className="text-gray-400">Secure Identity:</span>
            <span className="text-purple-400 font-bold">Verified</span>
          </div>
        </div>

        {/* Email Coordinate */}
        <div className="bg-cyber-card border border-gray-800 p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] text-gray-500 uppercase tracking-wider font-bold">Email Coordinate</span>
              <h4 className="text-xs font-medium font-mono text-gray-300 mt-2.5 truncate max-w-[170px]">{user.email || "N/A (Skipped)"}</h4>
            </div>
            <div className="h-10 w-10 rounded-xl bg-yellow-950/30 border border-yellow-900/40 flex items-center justify-center text-yellow-400">
              <Mail className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-900/60 flex items-center justify-between text-xs font-mono">
            <span className="text-gray-400">Email Status:</span>
            <span className="text-yellow-400 font-bold">{user.email ? "Linked" : "Bypassed"}</span>
          </div>
        </div>
      </div>

      {/* Main Column Split: Left = Lessons Catalog Tracker, Right = Tickets Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Lessons Checklist (8/12 cols) */}
        <div className="lg:col-span-8 bg-cyber-card border border-gray-800 rounded-3xl p-6 shadow-xl flex flex-col">
          <div className="mb-6">
            <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Terminal className="h-5 w-5 text-cyan-400" />
              Cadet Mission Status Ledger
            </h3>
            <p className="text-xs text-gray-400 mt-1">Review completed course objectives and resume your coding journey</p>
          </div>

          <div className="border border-gray-900 rounded-2xl overflow-hidden divide-y divide-gray-900">
            {lessons.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-500 italic">
                No active training missions found in curriculum directory.
              </div>
            ) : (
              lessons.map((lesson) => {
                const isCompleted = user.completedLessons?.includes(lesson.id);
                return (
                  <div 
                    key={lesson.id} 
                    className="p-4 bg-gray-950/10 hover:bg-gray-950/35 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs group"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className={`h-2 w-2 rounded-full ${isCompleted ? 'bg-green-400 shadow shadow-green-400/50' : 'bg-gray-700'}`} />
                        <span className="font-semibold text-white text-sm group-hover:text-cyan-400 transition-colors">
                          {lesson.title}
                        </span>
                        <span className="text-[9px] font-mono font-bold bg-gray-900 border border-gray-800 px-2 py-0.5 rounded text-gray-400 uppercase tracking-wide">
                          {lesson.module}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 pl-4">{lesson.shortDesc}</p>
                    </div>

                    <div className="flex items-center gap-4 pl-4 sm:pl-0">
                      <div className="text-right font-mono">
                        <span className="block text-[10px] text-gray-500 uppercase">Rewards</span>
                        <span className="block font-bold text-gray-200">{lesson.points} EXP</span>
                      </div>

                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-950/20 text-green-400 border border-green-900/40 rounded-full font-mono text-[10px] font-bold">
                          <CheckCircle className="h-3 w-3" /> COMPLETED
                        </span>
                      ) : (
                        <button
                          onClick={() => onSelectLesson(lesson)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-cyan-650 hover:bg-cyan-500 text-white rounded-lg transition-all text-[11px] font-bold cursor-pointer font-mono uppercase tracking-wide"
                        >
                          Launch <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Personal Support Tickets (4/12 cols) */}
        <div className="lg:col-span-4 bg-cyber-card border border-gray-800 rounded-3xl p-6 shadow-xl flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-pink-400" />
                Support Transmissions
              </h3>
              <p className="text-[10px] text-gray-400 mt-0.5">Assistance tickets filed with David</p>
            </div>
            <button
              onClick={() => loadStudentTickets()}
              title="Refresh tickets"
              className="p-1.5 rounded-lg border border-gray-800 hover:border-gray-700 hover:bg-gray-900 text-gray-400 hover:text-white transition-all cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoadingTickets ? "animate-spin" : ""}`} />
            </button>
          </div>

          {/* Ticket list */}
          <div className="flex-1 overflow-y-auto space-y-3 max-h-[350px] pr-1">
            {tickets.length === 0 ? (
              <div className="py-12 text-center text-[11px] text-gray-600 italic font-mono">
                No active help requests logged with headquarters.
              </div>
            ) : (
              tickets.map((t) => (
                <div 
                  key={t.id} 
                  className="bg-gray-950/30 border border-gray-900 rounded-xl p-3.5 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white truncate max-w-[150px]">{t.title}</span>
                    <span className={`px-2 py-0.5 rounded-full font-mono text-[9px] font-bold ${
                      t.status === "Open" 
                        ? "bg-yellow-950/40 text-yellow-400 border border-yellow-900/40" 
                        : "bg-green-950/40 text-green-400 border border-green-900/40"
                    }`}>
                      {t.status.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-gray-400 text-[11px] line-clamp-2 leading-relaxed">{t.description}</p>

                  <div className="text-[10px] font-mono text-gray-500">
                    Category: <span className="text-gray-400">{t.category}</span>
                  </div>

                  {t.adminNotes && (
                    <div className="mt-2.5 p-2.5 bg-pink-950/10 border-l-2 border-pink-500 rounded text-[11px] leading-relaxed">
                      <span className="font-mono font-bold text-pink-400 block mb-0.5">Response from David:</span>
                      <p className="text-gray-300 italic">{t.adminNotes}</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* MODAL: Submit Ticket Overlay */}
      {isSubmitTicketOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg rounded-2xl border border-pink-500/30 bg-cyber-card p-6 shadow-2xl shadow-pink-500/5">
            <div className="text-center mb-6">
              <h3 className="font-display text-lg font-bold text-white flex items-center justify-center gap-2">
                <ShieldAlert className="h-5 w-5 text-pink-500" />
                Initialize Assistance Transmission
              </h3>
              <p className="text-xs text-gray-400 mt-1">Submit your coding blockades directly to Super Admin David</p>
            </div>

            {successMessage && (
              <p className="mb-4 text-xs font-mono font-semibold text-green-400 bg-green-950/20 border border-green-800/40 p-3 rounded-lg">
                ✓ {successMessage}
              </p>
            )}

            {errorMessage && (
              <p className="mb-4 text-xs font-mono font-semibold text-red-400 bg-red-950/20 border border-red-800/40 p-3 rounded-lg">
                ⚠️ {errorMessage}
              </p>
            )}

            <form onSubmit={handleCreateTicket} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Category</label>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value)}
                  className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-white outline-none focus:border-pink-500/60 font-mono"
                >
                  <option value="Lesson Question">Lesson Question</option>
                  <option value="Code Submission Issue">Code Submission Issue</option>
                  <option value="Sandbox Bug">Sandbox Bug</option>
                  <option value="Other Assistance">Other Assistance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Brief Title</label>
                <input
                  type="text"
                  required
                  value={ticketTitle}
                  onChange={(e) => setTicketTitle(e.target.value)}
                  placeholder="e.g. Can't pass task checkpoint on HTML planets"
                  className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3.5 py-2.5 text-white outline-none focus:border-pink-500/60"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Comprehensive Description</label>
                <textarea
                  rows={4}
                  required
                  value={ticketDescription}
                  onChange={(e) => setTicketDescription(e.target.value)}
                  placeholder="Provide precise details, compile outputs or error messages so David can analyze properly..."
                  className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3.5 py-2.5 text-white outline-none focus:border-pink-500/60"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-900">
                <button
                  type="button"
                  onClick={() => setIsSubmitTicketOpen(false)}
                  className="px-4 py-2 rounded-lg border border-gray-850 text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingTicket}
                  className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-mono font-bold uppercase transition-all disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                >
                  {isSubmittingTicket ? "Broadcasting..." : "Transmit Broadcast"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
