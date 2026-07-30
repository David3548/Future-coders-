import { useState, useEffect } from "react";
import { 
  Play, Image, FileText, Calendar, ArrowRight, Lock, 
  ExternalLink, Film, HelpCircle, UserCheck, Sparkles, LogIn
} from "lucide-react";
import { ExhibitionItem } from "../types";

interface ExhibitionGalleryProps {
  onSignUp: () => void;
  onLogIn: () => void;
  isLoggedIn: boolean;
}

export default function ExhibitionGallery({ onSignUp, onLogIn, isLoggedIn }: ExhibitionGalleryProps) {
  const [exhibitions, setExhibitions] = useState<ExhibitionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "video" | "picture" | "note">("all");
  const [activeNote, setActiveNote] = useState<ExhibitionItem | null>(null);

  useEffect(() => {
    fetchExhibitions();
  }, []);

  const fetchExhibitions = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/exhibitions");
      if (res.ok) {
        const data = await res.json();
        setExhibitions(data);
      }
    } catch (err) {
      console.error("Failed to fetch exhibitions:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredExhibitions = exhibitions.filter(
    (item) => filter === "all" || item.type === filter
  );

  return (
    <div id="exhibition-gallery-view" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      
      {/* 🚀 Simple, Warm Welcome Banner */}
      <div id="exhibition-banner" className="relative mb-12 rounded-2xl border border-cyan-500/25 bg-gradient-to-r from-cyan-950/15 to-cyber-card p-6 sm:p-8 overflow-hidden shadow-xl shadow-cyan-950/10">
        <div className="absolute top-0 right-0 w-36 h-36 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-pink-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-400 border border-cyan-500/20 mb-3 font-mono uppercase tracking-wider">
            <Sparkles className="h-3 w-3 animate-pulse" />
            Public Exhibition Desk
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
            See What's Happening Inside <span className="bg-gradient-to-r from-cyan-400 to-pink-500 bg-clip-text text-transparent">Future Coders</span>
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-gray-400 leading-relaxed max-w-2xl">
            Welcome to our Public Exhibition Room! Below you can watch videos of our code lessons, view pictures of our holographic learning workspace, and read notes posted by our administrators. 
            Anyone can explore this gallery! To unlock your personalized learning dashboard, complete programming challenges, and chat with your AI guide, please create an account.
          </p>

          {!isLoggedIn && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                id="exhibit-banner-signup-btn"
                onClick={onSignUp}
                className="flex items-center gap-2 rounded-lg bg-pink-600 hover:bg-pink-500 px-4 py-2 font-display text-xs font-bold text-white transition-all shadow-md shadow-pink-600/25 hover:scale-102 cursor-pointer"
              >
                <span>Join Now (Create Account)</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                id="exhibit-banner-login-btn"
                onClick={onLogIn}
                className="flex items-center gap-2 rounded-lg bg-gray-950 hover:bg-gray-900 border border-gray-800 px-4 py-2 font-display text-xs font-bold text-gray-300 hover:text-white transition-all cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Log In</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 🧭 Easy Navigation Controls */}
      <div id="exhibition-filters-wrapper" className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 border-b border-gray-800 pb-5">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <span>Explore Administrator Posts</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">Simple filters to help you find videos, pictures, or notices quickly</p>
        </div>

        {/* Categories Tab Selector */}
        <div id="exhibition-tabs" className="flex flex-wrap items-center gap-1.5 bg-gray-950 p-1.5 rounded-xl border border-gray-800">
          <button
            id="filter-tab-all"
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              filter === "all"
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 shadow"
                : "text-gray-400 hover:text-white hover:bg-gray-900/50 border border-transparent"
            }`}
          >
            All Updates
          </button>
          <button
            id="filter-tab-video"
            onClick={() => setFilter("video")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              filter === "video"
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 shadow"
                : "text-gray-400 hover:text-white hover:bg-gray-900/50 border border-transparent"
            }`}
          >
            <Film className="h-3 w-3" />
            Videos
          </button>
          <button
            id="filter-tab-picture"
            onClick={() => setFilter("picture")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              filter === "picture"
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 shadow"
                : "text-gray-400 hover:text-white hover:bg-gray-900/50 border border-transparent"
            }`}
          >
            <Image className="h-3 w-3" />
            Pictures
          </button>
          <button
            id="filter-tab-note"
            onClick={() => setFilter("note")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              filter === "note"
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 shadow"
                : "text-gray-400 hover:text-white hover:bg-gray-900/50 border border-transparent"
            }`}
          >
            <FileText className="h-3 w-3" />
            Admin Notes
          </button>
        </div>
      </div>

      {/* 📦 Exhibition Items Feed */}
      {loading ? (
        <div className="flex h-48 flex-col items-center justify-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
          <p className="font-mono text-xs text-cyan-400 uppercase tracking-widest animate-pulse">Loading exhibition materials...</p>
        </div>
      ) : filteredExhibitions.length === 0 ? (
        <div id="exhibits-empty-state" className="text-center py-16 border border-dashed border-gray-800 rounded-2xl bg-gray-950/20">
          <HelpCircle className="mx-auto h-8 w-8 text-gray-500 mb-2" />
          <p className="text-sm text-gray-300 font-bold">No announcements available</p>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">There are currently no items under this category. Please check back later or try another filter!</p>
        </div>
      ) : (
        <div id="exhibition-items-grid" className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredExhibitions.map((item) => (
            <div 
              key={item.id}
              id={`exhibit-card-${item.id}`}
              className="group relative rounded-2xl border border-gray-800 bg-cyber-card overflow-hidden hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-950/5 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Visual Media Header based on type */}
                {item.type === "video" && (
                  <div className="relative aspect-video bg-black border-b border-gray-900 overflow-hidden">
                    {item.url ? (
                      item.url.startsWith("data:") ? (
                        <video
                          src={item.url}
                          controls
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <iframe
                          title={item.title}
                          src={item.url.includes("embed") ? item.url : `https://www.youtube.com/embed/${item.url}`}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      )
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-2">
                        <Film className="h-8 w-8" />
                        <span className="text-xs">No video link specified</span>
                      </div>
                    )}
                  </div>
                )}

                {item.type === "picture" && (
                  <div className="relative aspect-video bg-gray-950 border-b border-gray-900 overflow-hidden group">
                    {item.url ? (
                      <img
                        src={item.url}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-2">
                        <Image className="h-8 w-8" />
                        <span className="text-xs">No picture URL specified</span>
                      </div>
                    )}
                  </div>
                )}

                {item.type === "note" && (
                  <div className="relative p-6 bg-gradient-to-br from-pink-950/10 via-cyber-card to-cyber-card border-b border-gray-900/50 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-pink-400">
                      <FileText className="h-5 w-5" />
                      <span className="font-mono text-xs uppercase font-bold tracking-wider">Admin Notice</span>
                    </div>
                    <span className="text-[10px] text-gray-500 font-mono">{new Date(item.createdAt).toLocaleDateString()}</span>
                  </div>
                )}

                {/* Body Content */}
                <div className="p-6">
                  {item.type !== "note" && (
                    <div className="flex items-center justify-between mb-3 text-[10px] text-gray-500 font-mono">
                      <span className="flex items-center gap-1 text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-900/40">
                        {item.type === "video" ? <Film className="h-3 w-3" /> : <Image className="h-3 w-3" />}
                        {item.type.toUpperCase()}
                      </span>
                      <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>
                  )}

                  <h3 className="text-base font-bold text-white mb-2 leading-snug group-hover:text-cyan-400 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-wrap">
                    {item.content}
                  </p>
                </div>
              </div>

              {/* Card Footer Action */}
              <div className="px-6 pb-6 pt-2">
                {!isLoggedIn ? (
                  <div className="flex items-center justify-between pt-4 border-t border-gray-800/60 text-[11px] text-gray-500">
                    <span className="flex items-center gap-1 text-yellow-500/80 font-mono">
                      <Lock className="h-3 w-3" />
                      Guest Mode
                    </span>
                    <button 
                      onClick={onSignUp}
                      className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors hover:underline cursor-pointer flex items-center gap-0.5"
                    >
                      Sign up to reply
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between pt-4 border-t border-gray-800/60 text-[11px] text-gray-500">
                    <span className="text-green-500 font-mono flex items-center gap-1">
                      <UserCheck className="h-3 w-3" />
                      Enlisted Cadet
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 🎓 Promotion of Dashboard & Practice Lessons */}
      {!isLoggedIn && (
        <div id="promotional-enrollment-card" className="mt-16 text-center border border-pink-900/40 bg-gradient-to-br from-pink-950/10 via-cyber-card to-cyber-card p-8 sm:p-10 rounded-2xl">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Ready to start writing actual scripts?</h2>
          <p className="text-xs sm:text-sm text-gray-400 mt-2 max-w-2xl mx-auto leading-relaxed">
            By registering a free Future Coders account, you instantly unlock access to our **Lessons catalog**, a live browser-based **Sandbox code editor**, progress tracking with levels, and our kind AI assistant Ada-9!
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <button
              id="exhibition-promotion-signup-btn"
              onClick={onSignUp}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 px-6 py-3 font-display text-sm font-bold text-white transition-all shadow-md shadow-cyan-500/20 cursor-pointer"
            >
              <span>Begin Your Cadet Training</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
