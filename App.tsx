import { useState, useEffect, FormEvent } from "react";
import { 
  BookOpen, Terminal, User, Lock, Mail, Rocket, 
  Award, ShieldAlert, ArrowLeft, Check, CheckCircle2, 
  ChevronRight, ChevronLeft, Brain, Sparkles, LogIn, UserPlus, Star, Info,
  Key, Shield, Phone
} from "lucide-react";
import { User as UserType, Lesson } from "./types";
import Header from "./components/Header";
import CodePlayground from "./components/CodePlayground";
import AdminDashboard from "./components/AdminDashboard";
import Chatbot from "./components/Chatbot";
import StudentDashboard from "./components/StudentDashboard";
import OnboardingTour from "./components/OnboardingTour";
import SplashLoader from "./components/SplashLoader";
import ExhibitionGallery from "./components/ExhibitionGallery";

function getEmbedUrl(url: string | undefined): string | null {
  if (!url) return null;
  if (url.includes("youtube.com/embed/") || url.includes("player.vimeo.com/")) {
    return url;
  }
  const ytRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = url.match(ytRegex);
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }
  return null;
}

export default function App() {
  const [user, setUser] = useState<UserType | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [activeView, setActiveView] = useState<string>("exhibition");
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Loading and onboarding states
  const [showSplash, setShowSplash] = useState(true);
  const [showOnboardingTour, setShowOnboardingTour] = useState(false);

  // Form states
  const [authError, setAuthError] = useState<string | null>(null);
  const [loginForm, setLoginForm] = useState({ usernameOrEmail: "", password: "" });
  const [registerForm, setRegisterForm] = useState({ username: "", email: "", password: "", phone: "" });

  // Admin Gate Form states
  const [adminLoginForm, setAdminLoginForm] = useState({ usernameOrEmail: "", password: "" });
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);

  // Quiz checkpoint states
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizSuccess, setQuizSuccess] = useState<boolean | null>(null);

  // Level-Up Celebration Modal
  const [celebration, setCelebration] = useState<{ visible: boolean; newLevel: number; pointsClaimed: number } | null>(null);

  // Initial user session verification & lesson catalog fetch
  const initializeAcademy = async () => {
    setIsLoading(true);
    const token = localStorage.getItem("nova_token");
    try {
      // 1. Fetch current user session (me)
      if (token) {
        const meRes = await fetch("/api/auth/me", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (meRes.ok) {
          const mData = await meRes.json();
          if (mData.user) {
            setUser(mData.user);
            // If user is superadmin or admin, automatically redirect to control super-dashboard
            if (mData.user.role === "superadmin" || mData.user.role === "admin") {
              setActiveView("admin");
            } else {
              setActiveView("lessons");
            }
          } else {
            localStorage.removeItem("nova_token");
            setActiveView("exhibition");
          }
        } else {
          localStorage.removeItem("nova_token");
          setActiveView("exhibition");
        }
      } else {
        setActiveView("exhibition");
      }

      // 2. Fetch lessons catalog
      const lessonsRes = await fetch("/api/lessons");
      if (lessonsRes.ok) {
        const lData = await lessonsRes.json();
        setLessons(lData);
      }
    } catch (err) {
      console.error("Critical core telemetry synchronization failure:", err);
      setActiveView("exhibition");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    initializeAcademy();
  }, []);

  const handleRefreshUserContext = async () => {
    const token = localStorage.getItem("nova_token");
    if (!token) return;
    try {
      const meRes = await fetch("/api/auth/me", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (meRes.ok) {
        const mData = await meRes.json();
        if (mData.user) {
          setUser(mData.user);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Log in user
  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("nova_token", data.token);
        setUser(data.user);
        setLoginForm({ usernameOrEmail: "", password: "" });
        
        // Take super admins and general admins straight to the command center (Super Dashboard)
        if (data.user.role === "superadmin" || data.user.role === "admin") {
          setActiveView("admin");
        } else {
          setActiveView("lessons");
        }
      } else {
        setAuthError(data.error || "Authentication failed.");
      }
    } catch (err) {
      setAuthError("Primary server uplink failure.");
    }
  };

  // Log in admin via the secure gate
  const handleAdminLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAdminAuthError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adminLoginForm)
      });
      const data = await res.json();
      if (res.ok) {
        if (data.user.role === "superadmin" || data.user.role === "admin") {
          localStorage.setItem("nova_token", data.token);
          setUser(data.user);
          setAdminLoginForm({ usernameOrEmail: "", password: "" });
          setActiveView("admin");
        } else {
          setAdminAuthError("Access Denied: Cadet account detected. This command center is restricted to authorized administrative personnel only. If you have been promoted to an Admin, ensure you use your promoted account credentials.");
        }
      } else {
        setAdminAuthError(data.error || "Invalid administrator credentials. Security barrier maintained.");
      }
    } catch (err) {
      setAdminAuthError("Security barrier offline. Server link failed.");
    }
  };

  // Register user (Student)
  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registerForm)
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("nova_token", data.token);
        setUser(data.user);
        setRegisterForm({ username: "", email: "", password: "", phone: "" });
        setActiveView("student-dashboard");
        setShowOnboardingTour(true);
      } else {
        setAuthError(data.error || "Failed to establish cadet registration.");
      }
    } catch (err) {
      setAuthError("Registration server did not acknowledge request.");
    }
  };

  // Logout
  const handleLogout = async () => {
    const token = localStorage.getItem("nova_token");
    if (token) {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
    }
    localStorage.removeItem("nova_token");
    setUser(null);
    setSelectedLesson(null);
    setActiveView("exhibition");
  };

  // Open active lesson detail
  const handleSelectLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizSuccess(null);
    setActiveView("lesson-detail");
  };

  // Submit and claim lesson rewards
  const handleClaimLessonSuccess = async () => {
    if (!user) {
      setActiveView("login");
      return;
    }
    if (!selectedLesson) return;

    // First validate quiz answers
    const questions = selectedLesson.quiz;
    let allCorrect = true;
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (quizAnswers[q.id] !== q.correctAnswer) {
        allCorrect = false;
        break;
      }
    }

    setQuizSubmitted(true);
    setQuizSuccess(allCorrect);

    if (!allCorrect) {
      return; // Do not award EXP if quiz fails
    }

    // Call API to complete lesson
    const token = localStorage.getItem("nova_token");
    try {
      const res = await fetch(`/api/lessons/${selectedLesson.id}/complete`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        
        // Show celebratory Level-Up or Points Claim alert!
        const prevLevel = user.level;
        const nextLevel = data.user.level;
        
        setCelebration({
          visible: true,
          newLevel: nextLevel,
          pointsClaimed: selectedLesson.points
        });

        // Update local user state
        setUser(data.user);
        
        // Reload lesson list to update status markers
        const lessonsRes = await fetch("/api/lessons");
        if (lessonsRes.ok) {
          const lData = await lessonsRes.json();
          setLessons(lData);
        }
      }
    } catch (err) {
      console.error("Failed to sync points bounty:", err);
    }
  };

  // Simple custom Markdown rendering to display instructions beautifully
  const renderSimpleMarkdown = (text: string) => {
    return text.split("\n\n").map((para, pi) => {
      // Check Headers
      if (para.startsWith("## ")) {
        return (
          <h2 key={pi} className="font-display text-xl font-bold text-cyan-400 mt-6 mb-3 tracking-tight">
            {para.replace("## ", "")}
          </h2>
        );
      }
      if (para.startsWith("### ")) {
        return (
          <h3 key={pi} className="font-display text-base font-semibold text-pink-400 mt-4 mb-2">
            {para.replace("### ", "")}
          </h3>
        );
      }
      // Check Lists
      if (para.startsWith("- ") || para.startsWith("* ")) {
        return (
          <ul key={pi} className="list-disc pl-5 my-3 space-y-1 text-sm text-gray-300">
            {para.split("\n").map((item, ii) => (
              <li key={ii}>{item.replace(/^[-*]\s+/, "")}</li>
            ))}
          </ul>
        );
      }
      // Regular Paragraphs with custom bold/code highlights
      return (
        <p key={pi} className="text-sm leading-relaxed text-gray-300 my-3">
          {para.split(" ").map((word, wi) => {
            if (word.startsWith("**") && word.endsWith("**")) {
              return <strong key={wi} className="text-white mx-0.5">{word.replace(/\*\*/g, "")}</strong>;
            }
            if (word.startsWith("`") && word.endsWith("`")) {
              return <code key={wi} className="px-1.5 py-0.5 bg-gray-900 border border-gray-800 rounded text-cyan-400 text-xs font-mono mx-0.5">{word.replace(/`/g, "")}</code>;
            }
            return word + " ";
          })}
        </p>
      );
    });
  };

  if (showSplash) {
    return <SplashLoader onComplete={() => setShowSplash(false)} />;
  }

  // Find current lesson index and next/prev status
  const currentLessonIndex = selectedLesson ? lessons.findIndex((l) => l.id === selectedLesson.id) : -1;
  const hasPrevLesson = selectedLesson ? currentLessonIndex > 0 : false;
  const hasNextLesson = selectedLesson ? (currentLessonIndex !== -1 && currentLessonIndex < lessons.length - 1) : false;

  return (
    <div id="app-root-layout" className="min-h-screen bg-cyber-bg text-gray-100 flex flex-col justify-between selection:bg-cyan-500/20 selection:text-cyan-300">
      
      {/* Primary Navigation Hub */}
      <Header 
        user={user} 
        activeView={activeView} 
        onSetView={(view) => {
          setActiveView(view);
          setSelectedLesson(null);
        }} 
        onLogout={handleLogout} 
      />

      {/* CORE WRAPPER SECTION */}
      <main className="flex-1">
        
        {isLoading ? (
          <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
            <Rocket className="h-10 w-10 text-cyan-400 animate-bounce" />
            <p className="font-mono text-xs text-cyan-400 uppercase tracking-widest animate-pulse">Initializing Academy Cores...</p>
          </div>
        ) : (
          <>
            {/* VIEW 0: Public Exhibition Gallery */}
            {activeView === "exhibition" && (
              <ExhibitionGallery 
                onSignUp={() => setActiveView("register")}
                onLogIn={() => setActiveView("login")}
                isLoggedIn={user !== null}
              />
            )}

            {/* VIEW 1: Lessons Catalog */}
            {activeView === "lessons" && (
              <div id="lessons-catalog-view" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                
                {/* Visual Banner */}
                <div className="relative mb-12 rounded-3xl border border-cyan-900/40 bg-gradient-to-r from-cyan-950/20 via-cyber-card to-cyber-card p-8 sm:p-10 overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-pink-500/5 rounded-full blur-3xl pointer-events-none" />
                  
                  <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-400 border border-cyan-500/25 mb-4 font-mono uppercase tracking-wider">
                      <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                      Easy Coding Launchpad
                    </div>
                    <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                      Welcome to <span className="bg-gradient-to-r from-cyan-400 to-pink-500 bg-clip-text text-transparent">Future coders</span>
                    </h1>
                    <p className="mt-4 text-sm sm:text-base text-gray-400 leading-relaxed">
                      We break down programming into bite-sized, interactive, and beautifully simple cosmic steps. Designed specifically for beginners, Future coders helps you master coding with ease and confidence!
                    </p>
                  </div>
                </div>

                {/* Subtitle list headers */}
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="font-display text-xl font-bold tracking-tight text-white">Available Mission Modules</h2>
                    <p className="text-xs text-gray-400 mt-1">Select a launchpad module below to begin writing engine scripts</p>
                  </div>
                  <span className="font-mono text-xs text-cyan-400">{lessons.length} Missions in Space</span>
                </div>

                {/* Grid Lists */}
                <div id="lessons-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {lessons.map((lesson) => {
                    const isCompleted = user?.completedLessons?.includes(lesson.id);
                    return (
                      <div 
                        key={lesson.id}
                        id={`lesson-card-${lesson.id}`}
                        onClick={() => handleSelectLesson(lesson)}
                        className="group relative cursor-pointer rounded-2xl border border-gray-800 bg-cyber-card p-6 hover:border-cyan-500/40 hover:bg-gray-900/10 transition-all duration-300 flex flex-col justify-between"
                      >
                        {/* Glow highlights */}
                        <div className="absolute top-0 right-0 w-20 h-20 bg-cyan-500/0 group-hover:bg-cyan-500/5 rounded-full blur-xl transition-all pointer-events-none" />

                        <div>
                          {/* Module category metadata */}
                          <div className="flex items-center justify-between mb-4">
                            <span className="font-mono text-[10px] text-cyan-400 uppercase tracking-wider">{lesson.module}</span>
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold font-mono ${
                              lesson.difficulty === "Beginner" 
                                ? "bg-green-950/40 text-green-400 border border-green-900/40" 
                                : lesson.difficulty === "Intermediate"
                                  ? "bg-yellow-950/40 text-yellow-400 border border-yellow-900/40"
                                  : "bg-red-950/40 text-red-400 border border-red-900/40"
                            }`}>{lesson.difficulty}</span>
                          </div>

                          <h3 className="font-display text-base font-bold text-white group-hover:text-cyan-400 transition-colors mb-2">
                            {lesson.title}
                          </h3>
                          <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed mb-6">
                            {lesson.shortDesc}
                          </p>
                        </div>

                        {/* Status Footer */}
                        <div className="flex items-center justify-between pt-4 border-t border-gray-800/60 mt-auto">
                          <span className="font-mono text-xs text-gray-400 font-medium">Bounty: {lesson.points} EXP</span>
                          
                          {isCompleted ? (
                            <span className="flex items-center gap-1 text-xs font-semibold text-green-400 font-mono">
                              <Check className="h-3.5 w-3.5" />
                              Completed
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-xs text-gray-500 font-mono group-hover:text-white transition-colors">
                              Begin Mission
                              <ChevronRight className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}

            {/* VIEW 2: Lesson Detail (Split screen with editor) */}
            {activeView === "lesson-detail" && selectedLesson && (
              <div id="lesson-detail-view" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                
                {/* Back Navigation bar */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-6 bg-gray-950/40 p-3.5 rounded-2xl border border-gray-900">
                  <button
                    id="btn-back-to-lessons"
                    onClick={() => setActiveView("lessons")}
                    className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Catalog
                  </button>

                  {/* Front/Back Lesson Navigation Arrows */}
                  <div className="flex items-center gap-3">
                    <button
                      id="btn-prev-lesson"
                      disabled={!hasPrevLesson}
                      onClick={() => handleSelectLesson(lessons[currentLessonIndex - 1])}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-800 bg-gray-950/60 text-[10px] font-mono font-bold text-gray-400 hover:text-white hover:border-cyan-500/50 hover:bg-gray-900 transition-all disabled:opacity-30 disabled:hover:text-gray-400 disabled:hover:border-gray-800 disabled:hover:bg-gray-950/60 disabled:cursor-not-allowed cursor-pointer"
                      title="Previous Lesson"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      PREV
                    </button>
                    
                    <span className="text-[10px] font-mono font-bold text-gray-500 bg-gray-950 px-2.5 py-1 rounded-md border border-gray-900">
                      LESSON {currentLessonIndex + 1} / {lessons.length}
                    </span>

                    <button
                      id="btn-next-lesson"
                      disabled={!hasNextLesson}
                      onClick={() => handleSelectLesson(lessons[currentLessonIndex + 1])}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-800 bg-gray-950/60 text-[10px] font-mono font-bold text-gray-400 hover:text-white hover:border-cyan-500/50 hover:bg-gray-900 transition-all disabled:opacity-30 disabled:hover:text-gray-400 disabled:hover:border-gray-800 disabled:hover:bg-gray-950/60 disabled:cursor-not-allowed cursor-pointer"
                      title="Next Lesson"
                    >
                      NEXT
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="hidden lg:inline font-mono text-[10px] text-gray-500 uppercase tracking-widest">Active Mission Log</span>
                </div>

                {/* Theory vs Sandbox Code Editor Split */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                  
                  {/* Left Column: Theory & Quiz Checkpoint (Span 5) */}
                  <div className="xl:col-span-5 space-y-6">
                    {/* Theory Panel Card */}
                    <div className="bg-cyber-card rounded-2xl border border-gray-800 p-6 sm:p-8">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="font-mono text-[10px] text-cyan-400 uppercase tracking-wider font-semibold">{selectedLesson.module}</span>
                        <span className="h-1.5 w-1.5 rounded-full bg-gray-700" />
                        <span className="font-mono text-[10px] text-gray-400">{selectedLesson.difficulty}</span>
                      </div>
                      <h1 className="font-display text-xl sm:text-2xl font-bold text-white mb-4">
                        {selectedLesson.title}
                      </h1>
                      
                      <div className="prose prose-invert max-w-none">
                        {renderSimpleMarkdown(selectedLesson.fullContent)}
                      </div>

                      {/* Video, Image, and Resource Links provided by Super Admin */}
                      {(selectedLesson.videoUrl || selectedLesson.imageUrl || selectedLesson.linkUrl) && (
                        <div className="mt-6 pt-6 border-t border-gray-850 space-y-4">
                          <h4 className="font-mono text-[10px] text-cyan-400 uppercase tracking-widest font-bold">Uplinked Learning Materials</h4>
                          
                          {selectedLesson.videoUrl && (
                            <div className="space-y-1.5">
                              <span className="text-[10px] text-gray-500 font-mono">Video Session:</span>
                              {getEmbedUrl(selectedLesson.videoUrl) ? (
                                <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-gray-800 bg-black">
                                  <iframe
                                    src={getEmbedUrl(selectedLesson.videoUrl)!}
                                    title="Lesson Video Stream"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    className="absolute inset-0 w-full h-full border-0"
                                  />
                                </div>
                              ) : (
                                <div className="p-3 bg-gray-950 rounded-xl border border-gray-900 flex flex-col gap-2">
                                  <video 
                                    src={selectedLesson.videoUrl} 
                                    controls 
                                    className="w-full rounded-lg max-h-[300px] bg-black"
                                  />
                                  <a 
                                    href={selectedLesson.videoUrl} 
                                    target="_blank" 
                                    referrerPolicy="no-referrer"
                                    rel="noopener noreferrer"
                                    className="text-xs text-cyan-400 hover:underline font-mono inline-flex items-center gap-1"
                                  >
                                    Watch Direct Video Stream External ↗
                                  </a>
                                </div>
                              )}
                            </div>
                          )}

                          {selectedLesson.imageUrl && (
                            <div className="space-y-1.5">
                              <span className="text-[10px] text-gray-500 font-mono">Holographic Reference Image:</span>
                              <div className="relative rounded-xl overflow-hidden border border-gray-800 bg-gray-950/40 p-2 group">
                                <img
                                  src={selectedLesson.imageUrl}
                                  alt="Holographic reference visual"
                                  referrerPolicy="no-referrer"
                                  className="w-full h-auto rounded-lg object-contain max-h-[350px] transition-all group-hover:scale-[1.02]"
                                />
                              </div>
                            </div>
                          )}

                          {selectedLesson.linkUrl && (
                            <div className="space-y-1.5">
                              <span className="text-[10px] text-gray-500 font-mono">External Core Intelligence Link:</span>
                              <a
                                href={selectedLesson.linkUrl}
                                target="_blank"
                                referrerPolicy="no-referrer"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between p-3 rounded-xl bg-gray-950 border border-gray-900 hover:border-cyan-500/30 text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-all group cursor-pointer"
                              >
                                <span>{selectedLesson.linkTitle || "MDN Documentation Reference"}</span>
                                <span className="transform translate-x-0 group-hover:translate-x-1 transition-transform">↗</span>
                              </a>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Quiz Checkpoint Card */}
                    <div id="quiz-checkpoint-card" className="bg-cyber-card rounded-2xl border border-gray-800 p-6">
                      <h3 className="font-display text-sm font-bold text-gray-200 flex items-center gap-2 mb-4">
                        <Brain className="h-4 w-4 text-cyan-400 animate-pulse" />
                        Knowledge Reactor Quiz ({selectedLesson.quiz.length} Questions)
                      </h3>

                      <div className="space-y-6">
                        {selectedLesson.quiz.map((q, qi) => (
                          <div key={q.id} className="space-y-2">
                            <p className="text-xs text-gray-300 font-medium">
                              <span className="text-cyan-400 font-mono mr-1">{qi + 1}.</span> {q.question}
                            </p>
                            <div className="grid grid-cols-1 gap-2 pl-3">
                              {q.options.map((opt, oi) => {
                                const isSelected = quizAnswers[q.id] === oi;
                                return (
                                  <button
                                    key={oi}
                                    onClick={() => {
                                      if (quizSubmitted && quizSuccess) return; // Lock if completed
                                      setQuizAnswers({ ...quizAnswers, [q.id]: oi });
                                    }}
                                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-sans transition-all border ${
                                      isSelected 
                                        ? "bg-cyan-950/40 text-cyan-400 border-cyan-800" 
                                        : "bg-gray-950 text-gray-400 border-gray-900 hover:border-gray-800"
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>

                            {/* Show error hint or correct state on submit */}
                            {quizSubmitted && (
                              <div className="mt-2 pl-3 text-[11px] leading-relaxed">
                                {quizAnswers[q.id] === q.correctAnswer ? (
                                  <span className="text-green-400 flex items-center gap-1 font-mono">
                                    <Check className="h-3 w-3" /> Correct choice.
                                  </span>
                                ) : (
                                  <span className="text-red-400 block font-sans">
                                    ❌ Incorrect: {q.explanation}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Display Submit & claim parameters */}
                      <div className="mt-6 pt-4 border-t border-gray-800/60">
                        {!user ? (
                          <div className="flex items-center gap-2 p-3 bg-cyan-950/20 rounded-lg border border-cyan-900/40 text-xs text-cyan-400">
                            <Info className="h-4 w-4" />
                            <span>Please sign in to register completions and save experience progress!</span>
                          </div>
                        ) : (
                          <>
                            {quizSubmitted && quizSuccess === false && (
                              <p className="text-xs text-red-400 font-medium mb-3">
                                ⚠️ Shield logic mismatched. Check quiz error suggestions and review again.
                              </p>
                            )}

                            {user.completedLessons.includes(selectedLesson.id) ? (
                              <div className="space-y-3">
                                <div className="flex items-center gap-2 p-3 bg-green-950/10 border border-green-900/40 rounded-xl text-green-400 text-xs font-semibold">
                                  <CheckCircle2 className="h-4.5 w-4.5" />
                                  <span>Complete! Mission logged. +{selectedLesson.points} EXP gained.</span>
                                </div>
                                {hasNextLesson && (
                                  <button
                                    onClick={() => handleSelectLesson(lessons[currentLessonIndex + 1])}
                                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold font-display text-sm transition-all cursor-pointer"
                                  >
                                    Proceed to Next Lesson
                                    <ChevronRight className="h-4.5 w-4.5" />
                                  </button>
                                )}
                              </div>
                            ) : (
                              <button
                                id="btn-submit-mission"
                                onClick={handleClaimLessonSuccess}
                                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-bold font-display text-sm shadow-lg shadow-pink-600/20 transition-all"
                              >
                                Validate Answers & Claim EXP Bounty
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Code Editor Space (Span 7) */}
                  <div className="xl:col-span-7">
                    <CodePlayground 
                      lesson={selectedLesson} 
                      onLessonCompleted={handleClaimLessonSuccess} 
                    />
                  </div>

                </div>

              </div>
            )}

            {/* VIEW 3: Standalone Sandbox Playground */}
            {activeView === "playground" && (
              <div id="standalone-playground-view" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="mb-8">
                  <h1 className="font-display text-2xl font-extrabold text-white">
                    Cybernetic Sandbox Engine
                  </h1>
                  <p className="text-xs text-gray-400 mt-1">
                    An open telemetry launchpad. Write HTML, CSS, or JavaScript code freely with no boundaries. Complete control, live updates.
                  </p>
                </div>

                <CodePlayground />
              </div>
            )}

            {/* VIEW 3b: Cadet Progress Dashboard */}
            {activeView === "student-dashboard" && user && (
              <StudentDashboard 
                user={user} 
                lessons={lessons} 
                onSelectLesson={(lesson) => {
                  setSelectedLesson(lesson);
                  setActiveView("lesson-detail");
                }}
                onStartOnboarding={() => setShowOnboardingTour(true)}
              />
            )}

            {/* VIEW 4: Super Admin Control Dashboard */}
            {activeView === "admin" && user && (user.role === "superadmin" || user.role === "admin") && (
              <AdminDashboard currentUser={user} onRefreshUserContext={handleRefreshUserContext} />
            )}

            {/* VIEW 4b: Secure Locked Admin Gate */}
            {activeView === "admin-gate" && (
              <div id="admin-gate-view" className="mx-auto max-w-md px-4 py-24">
                <div className="rounded-2xl border border-pink-900 bg-cyber-card p-8 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/5 rounded-full blur-2xl pointer-events-none" />

                  <div className="text-center mb-6">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-pink-950/40 border border-pink-800 text-pink-500">
                      <Lock className="h-6 w-6" />
                    </div>
                    <h2 className="font-display text-xl font-bold text-white tracking-tight">Admin Terminal Gate</h2>
                    <p className="text-xs text-gray-400 mt-1.5">Authorized Administrative Access Only</p>
                  </div>

                  {adminAuthError ? (
                    <div className="mb-4 text-xs font-semibold text-red-400 bg-red-950/20 border border-red-800/40 p-3 rounded-lg leading-relaxed">
                      ⚠️ {adminAuthError}
                    </div>
                  ) : (
                    <div className="mb-4 text-xs text-cyan-400 bg-cyan-950/10 border border-cyan-900/30 p-3 rounded-lg flex items-start gap-2 leading-relaxed font-sans">
                      <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>
                        Welcome to the administrative gate. To authorize any student cadet as an admin, promote their account role inside the Super Admin dashboard. Their student login password automatically enables full Admin access.
                      </span>
                    </div>
                  )}

                  <form onSubmit={handleAdminLoginSubmit} className="space-y-4 text-sm">
                    <div>
                      <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Admin Username or Email</label>
                      <div className="relative flex items-center">
                        <User className="absolute left-3 text-gray-500 h-4 w-4" />
                        <input
                          id="admin-gate-username"
                          type="text"
                          required
                          value={adminLoginForm.usernameOrEmail}
                          onChange={(e) => setAdminLoginForm({ ...adminLoginForm, usernameOrEmail: e.target.value })}
                          className="w-full rounded-lg border border-gray-800 bg-gray-950 pl-10 pr-4 py-2.5 text-white outline-none focus:border-pink-500/60"
                          placeholder="Admin Username"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Secure Password</label>
                      <div className="relative flex items-center">
                        <Lock className="absolute left-3 text-gray-500 h-4 w-4" />
                        <input
                          id="admin-gate-password"
                          type="password"
                          required
                          value={adminLoginForm.password}
                          onChange={(e) => setAdminLoginForm({ ...adminLoginForm, password: e.target.value })}
                          className="w-full rounded-lg border border-gray-800 bg-gray-950 pl-10 pr-4 py-2.5 text-white outline-none focus:border-pink-500/60"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>

                    <button
                      id="btn-admin-gate-submit"
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-pink-700 hover:bg-pink-600 text-white font-bold font-display tracking-wide shadow-md shadow-pink-900/20 transition-all cursor-pointer"
                    >
                      <Key className="h-4 w-4" />
                      Unlock Command Center
                    </button>
                  </form>

                  <div className="mt-6 text-center border-t border-gray-800/65 pt-4">
                    <button
                      onClick={() => {
                        setActiveView("exhibition");
                        setAdminAuthError(null);
                      }}
                      className="text-xs text-gray-400 hover:text-white font-medium underline"
                    >
                      Return to Public Exhibition
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 5: Sign In Page */}
            {activeView === "login" && (
              <div id="login-view" className="mx-auto max-w-md px-4 py-24">
                <div className="rounded-2xl border border-gray-800 bg-cyber-card p-8 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />

                  <div className="text-center mb-8">
                    <h2 className="font-display text-xl font-bold text-white">Log In to Your Account</h2>
                    <p className="text-xs text-gray-400 mt-1.5">Enter your details to access your dashboard and lessons</p>
                  </div>

                  {authError && (
                    <p className="mb-4 text-xs font-semibold text-red-400 bg-red-950/20 border border-red-800/40 p-3 rounded-lg">
                      ⚠️ {authError}
                    </p>
                  )}

                  <form onSubmit={handleLoginSubmit} className="space-y-4 text-sm">
                    <div>
                      <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Username or Email</label>
                      <div className="relative flex items-center">
                        <User className="absolute left-3 text-gray-500 h-4 w-4" />
                        <input
                          id="login-username-input"
                          type="text"
                          required
                          value={loginForm.usernameOrEmail}
                          onChange={(e) => setLoginForm({ ...loginForm, usernameOrEmail: e.target.value })}
                          className="w-full rounded-lg border border-gray-800 bg-gray-950 pl-10 pr-4 py-2.5 text-white outline-none focus:border-cyan-500/60"
                          placeholder="e.g. David"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Password</label>
                      <div className="relative flex items-center">
                        <Lock className="absolute left-3 text-gray-500 h-4 w-4" />
                        <input
                          id="login-password-input"
                          type="password"
                          required
                          value={loginForm.password}
                          onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                          className="w-full rounded-lg border border-gray-800 bg-gray-950 pl-10 pr-4 py-2.5 text-white outline-none focus:border-cyan-500/60"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>

                    <button
                      id="btn-login-submit"
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-white font-bold font-display tracking-wide shadow-md shadow-cyan-500/15 transition-all"
                    >
                      <LogIn className="h-4 w-4" />
                      Log In
                    </button>
                  </form>

                  <div className="mt-8 text-center border-t border-gray-800/60 pt-6">
                    <p className="text-xs text-gray-400">
                      New to the Academy?{" "}
                      <button
                        onClick={() => {
                          setActiveView("register");
                          setAuthError(null);
                        }}
                        className="text-cyan-400 font-bold hover:underline"
                      >
                        Create an account here!
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 6: Sign Up Page */}
            {activeView === "register" && (
              <div id="register-view" className="mx-auto max-w-md px-4 py-24">
                <div className="rounded-2xl border border-gray-800 bg-cyber-card p-8 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/5 rounded-full blur-2xl pointer-events-none" />

                  <div className="text-center mb-8">
                    <h2 className="font-display text-xl font-bold text-white">Create Your Academy Account</h2>
                    <p className="text-xs text-gray-400 mt-1.5">Please fill out the simple details below to start learning</p>
                  </div>

                  {authError && (
                    <p className="mb-4 text-xs font-semibold text-red-400 bg-red-950/20 border border-red-800/40 p-3 rounded-lg">
                      ⚠️ {authError}
                    </p>
                  )}

                  <form onSubmit={handleRegisterSubmit} className="space-y-4 text-sm">
                    <div>
                      <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Choose a Username</label>
                      <div className="relative flex items-center">
                        <User className="absolute left-3 text-gray-500 h-4 w-4" />
                        <input
                          id="register-username-input"
                          type="text"
                          required
                          value={registerForm.username}
                          onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value })}
                          className="w-full rounded-lg border border-gray-800 bg-gray-950 pl-10 pr-4 py-2.5 text-white outline-none focus:border-cyan-500/60"
                          placeholder="e.g. AstroCoder"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Your Phone Number (Required)</label>
                      <div className="relative flex items-center">
                        <Phone className="absolute left-3 text-gray-500 h-4 w-4" />
                        <input
                          id="register-phone-input"
                          type="tel"
                          required
                          value={registerForm.phone}
                          onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                          className="w-full rounded-lg border border-gray-800 bg-gray-950 pl-10 pr-4 py-2.5 text-white outline-none focus:border-cyan-500/60"
                          placeholder="e.g. +1 555-0199"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Your Email Address (Optional)</label>
                      <div className="relative flex items-center">
                        <Mail className="absolute left-3 text-gray-500 h-4 w-4" />
                        <input
                          id="register-email-input"
                          type="email"
                          value={registerForm.email}
                          onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                          className="w-full rounded-lg border border-gray-800 bg-gray-950 pl-10 pr-4 py-2.5 text-white outline-none focus:border-cyan-500/60"
                          placeholder="e.g. email@domain.com"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Choose a Password</label>
                      <div className="relative flex items-center">
                        <Lock className="absolute left-3 text-gray-500 h-4 w-4" />
                        <input
                          id="register-password-input"
                          type="password"
                          required
                          value={registerForm.password}
                          onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                          className="w-full rounded-lg border border-gray-800 bg-gray-950 pl-10 pr-4 py-2.5 text-white outline-none focus:border-cyan-500/60"
                          placeholder="••••••••"
                        />
                      </div>
                    </div>

                    <button
                      id="btn-register-submit"
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-400 hover:to-pink-500 text-white font-bold font-display tracking-wide shadow-md shadow-pink-500/15 transition-all"
                    >
                      <UserPlus className="h-4 w-4" />
                      Create My Account & Start Learning
                    </button>
                  </form>

                  <div className="mt-8 text-center border-t border-gray-800/60 pt-6">
                    <p className="text-xs text-gray-400">
                      Already have an account?{" "}
                      <button
                        onClick={() => {
                          setActiveView("login");
                          setAuthError(null);
                        }}
                        className="text-pink-400 font-bold hover:underline"
                      >
                        Log in here!
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

      </main>

      {/* FLOAT CHAT COMPANION */}
      <Chatbot currentUser={user} />

      {/* LEVEL UP / REWARD CELEBRATION MODAL */}
      {celebration && celebration.visible && (
        <div id="celebration-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-fade-in">
          <div className="relative w-full max-w-sm rounded-3xl border border-cyan-500/30 bg-cyber-card p-8 text-center shadow-2xl shadow-cyan-500/15">
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-pink-500/5 rounded-full blur-2xl pointer-events-none" />

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-500 to-pink-500 text-white shadow-lg shadow-cyan-500/20 mb-6">
              <Award className="h-8 w-8 animate-bounce" />
            </div>

            <h2 className="font-display text-xl font-bold text-white mb-2">Mission Log Consolidated!</h2>
            <p className="text-xs text-gray-400 leading-relaxed mb-6">
              Awesome job, Cadet! You solved the knowledge check questions and successfully executed the engine core.
            </p>

            <div className="bg-gray-950 rounded-xl p-4 border border-gray-850 flex justify-around gap-4 mb-6">
              <div>
                <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider font-bold">Reward Claimed</p>
                <p className="text-lg font-bold text-cyan-400 font-display">+{celebration.pointsClaimed} EXP</p>
              </div>
              <div className="border-r border-gray-850" />
              <div>
                <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider font-bold">Current Standing</p>
                <p className="text-lg font-bold text-pink-400 font-display">Level {celebration.newLevel}</p>
              </div>
            </div>

            <button
              id="btn-celebration-close"
              onClick={() => setCelebration(null)}
              className="w-full py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold font-display tracking-wider uppercase transition-colors"
            >
              Continue Mission Path
            </button>
          </div>
        </div>
      )}

      {/* Onboarding Tour System Overlay */}
      {showOnboardingTour && (
        <OnboardingTour onClose={() => setShowOnboardingTour(false)} />
      )}

      {/* FOOTER */}
      <footer id="app-footer" className="w-full border-t border-gray-900 bg-gray-950/40 py-6 text-center text-xs text-gray-500 font-mono flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
        <p>© 2026 Future coders. Powered by <span className="text-pink-500/80 font-bold hover:text-pink-500 transition-colors">Gizzy Tech</span>. Translating complex parameters into crystal-clear logic.</p>
        <button 
          id="btn-footer-admin-gate"
          onClick={() => {
            if (user && (user.role === "admin" || user.role === "superadmin")) {
              setActiveView("admin");
            } else {
              setActiveView("admin-gate");
            }
          }}
          className="opacity-50 hover:opacity-100 transition-all text-gray-400 hover:text-pink-400 hover:border-pink-900/50 bg-gray-900/40 hover:bg-pink-950/10 border border-gray-800 px-2.5 py-1 rounded flex items-center gap-1 cursor-pointer text-[10px]"
          title="Admin Secure Command Portal"
        >
          <Shield className="h-3 w-3 text-pink-500" />
          Admin Portal
        </button>
      </footer>

    </div>
  );
}
