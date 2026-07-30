import React, { useState, useEffect, FormEvent } from "react";
import { 
  Users, BookOpen, BarChart3, ShieldAlert, Plus, Trash2, Edit3, Shield, 
  ShieldCheck, UserMinus, UserCheck, AlertTriangle, Save, X, Activity, 
  LifeBuoy, Terminal, MessageSquare, CheckCircle, Clock, Eye, Send, ArrowRight, BookOpenCheck, Medal, Sparkles,
  Film, Image, FileText, PlusCircle, Trash, Database, Search, ArrowLeft, RefreshCw
} from "lucide-react";
import { User, Lesson, QuizQuestion, DirectMessage } from "../types";

interface AdminDashboardProps {
  currentUser: User;
  onRefreshUserContext: () => void;
}

export default function AdminDashboard({ currentUser, onRefreshUserContext }: AdminDashboardProps) {
  // Tabs: telemetry, users, lessons, chat, exhibition, database
  const [activeTab, setActiveTab] = useState<"telemetry" | "users" | "lessons" | "chat" | "exhibition" | "database">("telemetry");
  const [users, setUsers] = useState<User[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  
  // Database states
  const [dbStats, setDbStats] = useState<any | null>(null);
  const [dbQuery, setDbQuery] = useState("");
  const [dbResults, setDbResults] = useState<any[]>([]);
  const [dbPage, setDbPage] = useState(1);
  const [dbTotalPages, setDbTotalPages] = useState(1);
  const [dbTotalResults, setDbTotalResults] = useState(0);
  const [isDbLoading, setIsDbLoading] = useState(false);
  const [dbRole, setDbRole] = useState("");

  // Chat wiretap modes
  const [chatMode, setChatMode] = useState<"admin" | "wiretap">("admin");
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<any | null>(null);
  const [wiretapMessages, setWiretapMessages] = useState<any[]>([]);

  // Exhibition management states
  const [exhibitions, setExhibitions] = useState<any[]>([]);
  const [isExhibitionsLoading, setIsExhibitionsLoading] = useState(false);
  const [newExhibitForm, setNewExhibitForm] = useState({
    type: "video" as "video" | "picture" | "note",
    title: "",
    url: "",
    content: ""
  });
  const [uploadSourceMode, setUploadSourceMode] = useState<"upload" | "url">("upload");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  
  // Interaction/Filtering states
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [adminNotesInput, setAdminNotesInput] = useState("");
  const [ticketStatusInput, setTicketStatusInput] = useState<"Open" | "In Progress" | "Resolved">("Open");
  const [activityFilter, setActivityFilter] = useState<"all" | "registration" | "lesson_complete" | "ai_chat">("all");
  const [chartMetric, setChartMetric] = useState<"all" | "chats" | "sandbox" | "cadets">("all");

  // Direct chat management states
  const [selectedChatUserId, setSelectedChatUserId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<DirectMessage[]>([]);
  const [newMessageInput, setNewMessageInput] = useState("");
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  // Student 360 Progress Analyzer Overlay State
  const [viewingStudentProgress, setViewingStudentProgress] = useState<User | null>(null);

  // Lesson form state
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonForm, setLessonForm] = useState({
    title: "",
    module: "",
    difficulty: "Beginner" as "Beginner" | "Intermediate" | "Advanced",
    shortDesc: "",
    fullContent: "",
    codeTemplate: "",
    codeLanguage: "html",
    points: 100,
    quizJson: "[]",
    videoUrl: "",
    imageUrl: "",
    linkUrl: "",
    linkTitle: ""
  });

  const [notification, setNotification] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch all primary admin logs & dynamic telemetry metrics with robust individual try-catch blocks
  const loadData = async () => {
    const token = localStorage.getItem("nova_token");
    if (!token) return;

    // 1. Fetch Users
    try {
      const usersRes = await fetch("/api/admin/users", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (usersRes.ok) {
        const uData = await usersRes.json();
        setUsers(uData);
      }
    } catch (err) {
      console.warn("Telemetry warning: users fetch stalled or failed", err);
    }

    // 2. Fetch Lessons
    try {
      const lessonsRes = await fetch("/api/lessons");
      if (lessonsRes.ok) {
        const lData = await lessonsRes.json();
        setLessons(lData);
      }
    } catch (err) {
      console.warn("Telemetry warning: lessons fetch stalled or failed", err);
    }

    // 3. Fetch Tickets
    try {
      const ticketsRes = await fetch("/api/admin/tickets", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (ticketsRes.ok) {
        const tData = await ticketsRes.json();
        setTickets(tData);
      }
    } catch (err) {
      console.warn("Telemetry warning: tickets fetch stalled or failed", err);
    }

    // 4. Fetch Activities
    try {
      const activitiesRes = await fetch("/api/admin/activities", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (activitiesRes.ok) {
        const aData = await activitiesRes.json();
        setActivities(aData);
      }
    } catch (err) {
      console.warn("Telemetry warning: activities fetch stalled or failed", err);
    }
  };

  useEffect(() => {
    loadData();
    // Poll telemetry logs periodically to feel highly real-time (every 10 seconds)
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  // Load chat messages for selected user
  const loadChatMessages = async (userId: string) => {
    try {
      const token = localStorage.getItem("nova_token");
      if (!token) return;
      const res = await fetch(`/api/chat/history/${userId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setChatMessages(data);
      }
    } catch (err) {
      console.error("Failed to load chat history:", err);
    }
  };

  // Load database analytics
  const fetchDbStats = async () => {
    try {
      const token = localStorage.getItem("nova_token");
      if (!token) return;
      const res = await fetch("/api/admin/db-stats", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setDbStats(data);
      }
    } catch (err) {
      console.error("Failed to load db stats:", err);
    }
  };

  // Search database with scaling query
  const searchDatabase = async (queryText: string, pageNum: number, roleFilter: string = dbRole) => {
    setIsDbLoading(true);
    try {
      const token = localStorage.getItem("nova_token");
      if (!token) return;
      const res = await fetch(`/api/admin/db-search?query=${encodeURIComponent(queryText)}&page=${pageNum}&role=${encodeURIComponent(roleFilter)}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setDbResults(data.results);
        setDbTotalResults(data.pagination.totalResults);
        setDbTotalPages(data.pagination.totalPages);
        setDbPage(data.pagination.page);
      }
    } catch (err) {
      console.error("Failed to query scaling database:", err);
    } finally {
      setIsDbLoading(false);
    }
  };

  const handleSearchDB = (e: React.FormEvent) => {
    e.preventDefault();
    searchDatabase(dbQuery, 1, dbRole);
  };

  const handlePageChange = (pageNum: number) => {
    searchDatabase(dbQuery, pageNum, dbRole);
  };

  // Load chat conversations
  const fetchConversations = async () => {
    try {
      const token = localStorage.getItem("nova_token");
      if (!token) return;
      const res = await fetch("/api/admin/conversations", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } catch (err) {
      console.error("Failed to load conversation registry:", err);
    }
  };

  // Load wiretap messages between two target users
  const fetchWiretapMessages = async (userA: string, userB: string) => {
    try {
      const token = localStorage.getItem("nova_token");
      if (!token) return;
      const res = await fetch(`/api/chat/history/${userA}?withUserId=${userB}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setWiretapMessages(data);
      }
    } catch (err) {
      console.error("Failed to load wiretap messages:", err);
    }
  };

  // Active database tab trigger
  useEffect(() => {
    if (activeTab === "database") {
      fetchDbStats();
      searchDatabase(dbQuery, 1);
    }
  }, [activeTab]);

  // Active wiretap tab trigger
  useEffect(() => {
    if (activeTab === "chat" && chatMode === "wiretap") {
      fetchConversations();
      const interval = setInterval(fetchConversations, 5000);
      return () => clearInterval(interval);
    }
  }, [activeTab, chatMode]);

  // Active conversation wiretap loop
  useEffect(() => {
    if (activeTab === "chat" && chatMode === "wiretap" && selectedConversation) {
      fetchWiretapMessages(selectedConversation.userAId, selectedConversation.userBId);
      const interval = setInterval(() => {
        fetchWiretapMessages(selectedConversation.userAId, selectedConversation.userBId);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [activeTab, chatMode, selectedConversation]);

  // Poll chat messages for selected user if the chat tab is active
  useEffect(() => {
    if (activeTab === "chat" && selectedChatUserId) {
      loadChatMessages(selectedChatUserId);
      const chatInterval = setInterval(() => {
        loadChatMessages(selectedChatUserId);
      }, 3000); // Fast polling (3 seconds) for responsive chat
      return () => clearInterval(chatInterval);
    }
  }, [activeTab, selectedChatUserId]);

  const handleSendMessage = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedChatUserId || !newMessageInput.trim()) return;

    setIsSendingMessage(true);
    try {
      const token = localStorage.getItem("nova_token");
      const res = await fetch("/api/chat/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          receiverId: selectedChatUserId,
          text: newMessageInput.trim()
        })
      });
      if (res.ok) {
        setNewMessageInput("");
        loadChatMessages(selectedChatUserId);
      } else {
        showNotification("error", "Failed to transmit message.");
      }
    } catch (err) {
      showNotification("error", "Uplink network error transmitting message.");
    } finally {
      setIsSendingMessage(false);
    }
  };

  const fetchExhibitions = async () => {
    try {
      setIsExhibitionsLoading(true);
      const res = await fetch("/api/exhibitions");
      if (res.ok) {
        const data = await res.json();
        setExhibitions(data);
      }
    } catch (err) {
      console.error("Failed to load exhibitions:", err);
    } finally {
      setIsExhibitionsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 80 * 1024 * 1024) {
      showNotification("error", "File exceeds the 80MB size limit. Please choose a smaller file.");
      return;
    }

    setUploadedFileName(file.name);
    setIsUploadingFile(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setNewExhibitForm((prev) => ({
          ...prev,
          url: event.target!.result as string,
        }));
      }
      setIsUploadingFile(false);
    };
    reader.onerror = () => {
      showNotification("error", "Failed to read local file from device.");
      setIsUploadingFile(false);
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (activeTab === "exhibition") {
      fetchExhibitions();
    }
  }, [activeTab]);

  const handleAddExhibit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newExhibitForm.title) {
      showNotification("error", "Exhibition item must have a title.");
      return;
    }
    if (newExhibitForm.type !== "note" && !newExhibitForm.url) {
      if (uploadSourceMode === "upload") {
        showNotification("error", "Please select a file to upload from your device first.");
      } else {
        showNotification("error", "Please specify a valid URL link.");
      }
      return;
    }
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("nova_token");
      const res = await fetch("/api/exhibitions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(newExhibitForm)
      });
      if (res.ok) {
        showNotification("success", `Successfully published new exhibition ${newExhibitForm.type}!`);
        setNewExhibitForm({
          type: "video",
          title: "",
          url: "",
          content: ""
        });
        setUploadedFileName("");
        setUploadSourceMode("upload");
        fetchExhibitions();
      } else {
        const errData = await res.json();
        showNotification("error", errData.error || "Failed to publish exhibition.");
      }
    } catch (err) {
      showNotification("error", "Network error when uploading exhibition item.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteExhibit = async (id: string) => {
    if (!window.confirm("Are you sure you want to permanently remove this exhibition item? It will be removed from the public gallery immediately.")) return;
    try {
      const token = localStorage.getItem("nova_token");
      const res = await fetch(`/api/exhibitions/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (res.ok) {
        showNotification("success", "Exhibition item permanently deleted.");
        fetchExhibitions();
      } else {
        showNotification("error", "Failed to delete exhibition item.");
      }
    } catch (err) {
      showNotification("error", "Network failure while deleting exhibition item.");
    }
  };

  const showNotification = (type: "success" | "error", text: string) => {
    setNotification({ type, text });
    setTimeout(() => setNotification(null), 5000);
  };

  // Role management triggers
  const handleUpdateRole = async (targetUserId: string, newRole: "student" | "admin" | "superadmin") => {
    try {
      const token = localStorage.getItem("nova_token");
      const res = await fetch(`/api/admin/users/${targetUserId}/role`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ newRole })
      });

      const data = await res.json();
      if (res.ok) {
        showNotification("success", `Cadet ${data.user.username} role updated to ${newRole.toUpperCase()}.`);
        loadData();
        onRefreshUserContext();
      } else {
        showNotification("error", data.error || "Uplink failure changing role.");
      }
    } catch (err) {
      showNotification("error", "Failed to connect to primary network core.");
    }
  };

  // User deletion trigger
  const handleDeleteUser = async (targetUserId: string, targetUsername: string) => {
    if (!window.confirm(`Are you absolutely sure you want to permanently delete Cadet ${targetUsername}'s account? This action cannot be undone.`)) {
      return;
    }

    try {
      const token = localStorage.getItem("nova_token");
      const res = await fetch(`/api/admin/users/${targetUserId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });

      const data = await res.json();
      if (res.ok) {
        showNotification("success", `Account ${targetUsername} successfully vaporized.`);
        loadData();
      } else {
        showNotification("error", data.error || "Core error vaporizing account.");
      }
    } catch (err) {
      showNotification("error", "Database connection lost.");
    }
  };

  // Lesson Save action (Create or Edit)
  const handleSaveLesson = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    let parsedQuiz: QuizQuestion[] = [];
    try {
      parsedQuiz = JSON.parse(lessonForm.quizJson);
      if (!Array.isArray(parsedQuiz)) {
        throw new Error("Quiz field must be a valid JSON array.");
      }
    } catch (err: any) {
      showNotification("error", "Invalid Quiz JSON schema: " + err.message);
      setIsSubmitting(false);
      return;
    }

    try {
      const token = localStorage.getItem("nova_token");
      const url = editingLessonId ? `/api/lessons/${editingLessonId}` : "/api/lessons";
      const method = editingLessonId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          title: lessonForm.title,
          module: lessonForm.module,
          difficulty: lessonForm.difficulty,
          shortDesc: lessonForm.shortDesc,
          fullContent: lessonForm.fullContent,
          codeTemplate: lessonForm.codeTemplate,
          codeLanguage: lessonForm.codeLanguage,
          points: Number(lessonForm.points),
          quiz: parsedQuiz,
          videoUrl: lessonForm.videoUrl,
          imageUrl: lessonForm.imageUrl,
          linkUrl: lessonForm.linkUrl,
          linkTitle: lessonForm.linkTitle
        })
      });

      const data = await res.json();
      if (res.ok) {
        showNotification("success", editingLessonId ? "Lesson successfully re-calibrated." : "New mission log compiled successfully.");
        setEditingLessonId(null);
        setLessonForm({
          title: "",
          module: "",
          difficulty: "Beginner",
          shortDesc: "",
          fullContent: "",
          codeTemplate: "",
          codeLanguage: "html",
          points: 100,
          quizJson: "[]",
          videoUrl: "",
          imageUrl: "",
          linkUrl: "",
          linkTitle: ""
        });
        loadData();
      } else {
        showNotification("error", data.error || "Assembly compiler error during compilation.");
      }
    } catch (err) {
      showNotification("error", "Server did not acknowledge lesson update request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Populate lesson form for editing
  const startEditLesson = (lesson: Lesson) => {
    setEditingLessonId(lesson.id);
    setLessonForm({
      title: lesson.title,
      module: lesson.module,
      difficulty: lesson.difficulty,
      shortDesc: lesson.shortDesc,
      fullContent: lesson.fullContent,
      codeTemplate: lesson.codeTemplate || "",
      codeLanguage: lesson.codeLanguage,
      points: lesson.points,
      quizJson: JSON.stringify(lesson.quiz, null, 2),
      videoUrl: lesson.videoUrl || "",
      imageUrl: lesson.imageUrl || "",
      linkUrl: lesson.linkUrl || "",
      linkTitle: lesson.linkTitle || ""
    });
    setActiveTab("lessons");
  };

  // Delete Lesson action
  const handleDeleteLesson = async (lessonId: string, lessonTitle: string) => {
    if (!window.confirm(`Vaporize lesson "${lessonTitle}"? Students will lose access to its EXP.`)) {
      return;
    }

    try {
      const token = localStorage.getItem("nova_token");
      const res = await fetch(`/api/lessons/${lessonId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (res.ok) {
        showNotification("success", `Lesson "${lessonTitle}" successfully deleted.`);
        loadData();
      } else {
        const data = await res.json();
        showNotification("error", data.error || "System malfunction deleting lesson.");
      }
    } catch (err) {
      showNotification("error", "Unable to reach database server.");
    }
  };

  // Update Support Ticket Status & Admin Resolution Notes
  const handleResolveTicket = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    try {
      const token = localStorage.getItem("nova_token");
      const res = await fetch(`/api/admin/tickets/${selectedTicket.id}/resolve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          status: ticketStatusInput,
          adminNotes: adminNotesInput
        })
      });

      if (res.ok) {
        showNotification("success", `Ticket status successfully updated to [${ticketStatusInput}].`);
        loadData();
        setSelectedTicket(null);
      } else {
        const data = await res.json();
        showNotification("error", data.error || "Failed to transmit ticket parameters.");
      }
    } catch (err) {
      showNotification("error", "Loss of connection to ticket core module.");
    }
  };

  // Start ticket resolution flow
  const openTicketManager = (ticket: any) => {
    setSelectedTicket(ticket);
    setTicketStatusInput(ticket.status);
    setAdminNotesInput(ticket.adminNotes || "");
  };

  // Telemetry Calculations
  const totalCadets = users.length;
  const totalLessons = lessons.length;
  const avgLevel = totalCadets > 0 ? (users.reduce((acc, curr) => acc + curr.level, 0) / totalCadets).toFixed(1) : "0.0";
  const totalExp = users.reduce((acc, curr) => acc + curr.exp, 0);

  // Issues status counts
  const openTicketsCount = tickets.filter(t => t.status === "Open").length;
  const progressTicketsCount = tickets.filter(t => t.status === "In Progress").length;
  const resolvedTicketsCount = tickets.filter(t => t.status === "Resolved").length;

  // Filter activities
  const filteredActivities = activities.filter(act => {
    if (activityFilter === "all") return true;
    return act.type === activityFilter;
  });

  return (
    <div id="admin-dashboard-container" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      
      {/* Alert / Notification Bar */}
      {notification && (
        <div id="admin-notification" className={`mb-6 p-4 rounded-xl border flex items-center gap-3 font-medium text-sm animate-fade-in z-50 ${
          notification.type === "success" 
            ? "bg-green-950/20 text-green-400 border-green-800/60" 
            : "bg-red-950/20 text-red-400 border-red-800/60"
        }`}>
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <span>{notification.text}</span>
        </div>
      )}

      {/* Hero Welcome Display */}
      <div className="relative mb-8 rounded-2xl border border-pink-900/40 bg-gradient-to-r from-pink-950/10 via-cyber-card to-cyber-card p-6 sm:p-8 overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Shield className="h-5 w-5 text-pink-400 animate-pulse" />
              <span className="font-mono text-[10px] uppercase tracking-widest text-pink-400 font-bold">Terminal Control Suite</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Super Admin Command Deck
            </h1>
            <p className="mt-2 text-sm text-gray-400 max-w-xl">
              Welcome back Commander, <strong className="text-white">{currentUser.username}</strong>. Review active learning analytics, address cadet support issues, and control curriculum systems in real-time.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-pink-950/30 border border-pink-900/50 rounded-xl px-4 py-3 shrink-0">
            <ShieldCheck className="h-8 w-8 text-pink-500" />
            <div className="font-mono">
              <p className="text-[10px] text-pink-400 uppercase tracking-widest font-bold">System Status</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-ping" />
                <span className="text-xs font-bold text-white uppercase">Operational</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Subtabs Navigation */}
      <div className="flex border-b border-gray-800 mb-8 overflow-x-auto gap-4">
        <button
          id="admin-tab-telemetry"
          onClick={() => setActiveTab("telemetry")}
          className={`flex items-center gap-2 pb-4 font-display text-sm font-bold tracking-wide transition-colors border-b-2 shrink-0 ${
            activeTab === "telemetry" 
              ? "border-pink-500 text-pink-400" 
              : "border-transparent text-gray-400 hover:text-gray-200"
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          Control Room & Analytics
          {openTicketsCount > 0 && (
            <span className="bg-rose-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-mono animate-pulse">
              {openTicketsCount}
            </span>
          )}
        </button>

        <button
          id="admin-tab-users"
          onClick={() => setActiveTab("users")}
          className={`flex items-center gap-2 pb-4 font-display text-sm font-bold tracking-wide transition-colors border-b-2 shrink-0 ${
            activeTab === "users" 
              ? "border-pink-500 text-pink-400" 
              : "border-transparent text-gray-400 hover:text-gray-200"
          }`}
        >
          <Users className="h-4 w-4" />
          User Control Matrix
        </button>

        <button
          id="admin-tab-lessons"
          onClick={() => setActiveTab("lessons")}
          className={`flex items-center gap-2 pb-4 font-display text-sm font-bold tracking-wide transition-colors border-b-2 shrink-0 ${
            activeTab === "lessons" 
              ? "border-pink-500 text-pink-400" 
              : "border-transparent text-gray-400 hover:text-gray-200"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Curriculum Reactor
        </button>

        <button
          id="admin-tab-chat"
          onClick={() => setActiveTab("chat")}
          className={`flex items-center gap-2 pb-4 font-display text-sm font-bold tracking-wide transition-colors border-b-2 shrink-0 ${
            activeTab === "chat" 
              ? "border-pink-500 text-pink-400" 
              : "border-transparent text-gray-400 hover:text-gray-200"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          Student Direct Chat
        </button>

        <button
          id="admin-tab-exhibition"
          onClick={() => setActiveTab("exhibition")}
          className={`flex items-center gap-2 pb-4 font-display text-sm font-bold tracking-wide transition-colors border-b-2 shrink-0 ${
            activeTab === "exhibition" 
              ? "border-pink-500 text-pink-400" 
              : "border-transparent text-gray-400 hover:text-gray-200"
          }`}
        >
          <Film className="h-4 w-4" />
          Exhibition Manager
        </button>

        <button
          id="admin-tab-database"
          onClick={() => setActiveTab("database")}
          className={`flex items-center gap-2 pb-4 font-display text-sm font-bold tracking-wide transition-colors border-b-2 shrink-0 ${
            activeTab === "database" 
              ? "border-pink-500 text-pink-400" 
              : "border-transparent text-gray-400 hover:text-gray-200"
          }`}
        >
          <Database className="h-4 w-4" />
          CyberDB Storage Engine
        </button>
      </div>

      {/* TAB CONTENT: 1. Control Room & Analytics (Telemetry) */}
      {activeTab === "telemetry" && (
        <div className="space-y-8">
          
          {/* Main Stat Matrix blocks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-cyber-card border border-gray-800 p-5 rounded-2xl relative overflow-hidden shadow-lg shadow-black/40">
              <div className="absolute top-0 right-0 p-3 text-cyan-500/10">
                <Users className="h-16 w-16" />
              </div>
              <p className="font-mono text-[10px] text-gray-400 uppercase tracking-widest font-bold">Enrolled Cadets</p>
              <h3 className="font-display text-4xl font-bold text-white mt-2">{totalCadets}</h3>
              <p className="text-[11px] text-gray-500 mt-1">Nodes mapped in central system</p>
            </div>

            <div className="bg-cyber-card border border-gray-800 p-5 rounded-2xl relative overflow-hidden shadow-lg shadow-black/40">
              <div className="absolute top-0 right-0 p-3 text-cyan-500/10">
                <BookOpen className="h-16 w-16" />
              </div>
              <p className="font-mono text-[10px] text-gray-400 uppercase tracking-widest font-bold">Lessons In Orbit</p>
              <h3 className="font-display text-4xl font-bold text-white mt-2">{totalLessons}</h3>
              <p className="text-[11px] text-gray-500 mt-1">Syllabus modules online</p>
            </div>

            <div className="bg-cyber-card border border-gray-800 p-5 rounded-2xl relative overflow-hidden shadow-lg shadow-black/40">
              <div className="absolute top-0 right-0 p-3 text-cyan-500/10">
                <ShieldCheck className="h-16 w-16" />
              </div>
              <p className="font-mono text-[10px] text-gray-400 uppercase tracking-widest font-bold">Uplink Activity Index</p>
              <h3 className="font-display text-4xl font-bold text-white mt-2">{avgLevel}</h3>
              <p className="text-[11px] text-gray-500 mt-1">Average Cadet Standing Level</p>
            </div>

            <div className="bg-cyber-card border border-pink-500/25 p-5 rounded-2xl relative overflow-hidden shadow-lg shadow-pink-500/5">
              <div className="absolute top-0 right-0 p-3 text-rose-500/10">
                <ShieldAlert className="h-16 w-16" />
              </div>
              <p className="font-mono text-[10px] text-pink-400 uppercase tracking-widest font-bold">Open Support Issues</p>
              <div className="flex items-baseline gap-2 mt-2">
                <h3 className="font-display text-4xl font-bold text-white">{openTicketsCount}</h3>
                {openTicketsCount > 0 && (
                  <span className="text-[10px] bg-rose-500/25 text-rose-400 border border-rose-500/40 px-2 py-0.5 rounded font-mono font-bold animate-pulse">
                    Action Needed!
                  </span>
                )}
              </div>
              <p className="text-[11px] text-gray-500 mt-1">{tickets.length} total Cadet cases filed</p>
            </div>
          </div>

          {/* Dynamic Spectrum Telemetry Chart (Custom Interactive SVG Chart) */}
          <div className="bg-cyber-card rounded-2xl border border-gray-800 p-6 shadow-xl relative">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
              <div>
                <h3 className="font-display text-sm font-bold text-gray-200 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-pink-400 animate-pulse" />
                  Telemetry Activity Spectrum (Past 7 Days)
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">Uplink request frequency indices mapped to orbital rotation schedules</p>
              </div>
              
              {/* Interactive toggle pills */}
              <div className="flex p-1 bg-gray-950 rounded-lg border border-gray-800 text-[10px] font-mono font-bold self-start sm:self-center">
                <button
                  onClick={() => setChartMetric("all")}
                  className={`px-3 py-1 rounded-md transition-all ${chartMetric === "all" ? "bg-pink-950/65 text-pink-400" : "text-gray-500 hover:text-gray-300"}`}
                >
                  All Signals
                </button>
                <button
                  onClick={() => setChartMetric("chats")}
                  className={`px-3 py-1 rounded-md transition-all ${chartMetric === "chats" ? "bg-cyan-950/65 text-cyan-400" : "text-gray-500 hover:text-gray-300"}`}
                >
                  AI Chats
                </button>
                <button
                  onClick={() => setChartMetric("sandbox")}
                  className={`px-3 py-1 rounded-md transition-all ${chartMetric === "sandbox" ? "bg-purple-950/65 text-purple-400" : "text-gray-500 hover:text-gray-300"}`}
                >
                  Sandboxes
                </button>
              </div>
            </div>

            {/* Futuristic SVG Area and Polyline Chart */}
            <div className="w-full h-56 relative">
              <svg viewBox="0 0 700 220" className="w-full h-full overflow-visible" preserveAspectRatio="none">
                <defs>
                  {/* Neon Glow Filters */}
                  <linearGradient id="cyan-glow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.4"/>
                    <stop offset="100%" stopColor="#00f0ff" stopOpacity="0.0"/>
                  </linearGradient>
                  <linearGradient id="pink-glow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ec4899" stopOpacity="0.4"/>
                    <stop offset="100%" stopColor="#ec4899" stopOpacity="0.0"/>
                  </linearGradient>
                </defs>

                {/* Horizontal Guide Lines */}
                <line x1="40" y1="20" x2="680" y2="20" stroke="#1f2937" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="40" y1="70" x2="680" y2="70" stroke="#1f2937" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="40" y1="120" x2="680" y2="120" stroke="#1f2937" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="40" y1="170" x2="680" y2="170" stroke="#1f2937" strokeWidth="1" strokeDasharray="3 3" />
                
                {/* Y-Axis Indexes */}
                <text x="15" y="24" className="fill-gray-600 font-mono text-[9px] text-right">100</text>
                <text x="15" y="74" className="fill-gray-600 font-mono text-[9px] text-right">50</text>
                <text x="15" y="124" className="fill-gray-600 font-mono text-[9px] text-right">25</text>
                <text x="15" y="174" className="fill-gray-600 font-mono text-[9px] text-right">0</text>

                {/* AREA PLOTS */}
                {(chartMetric === "all" || chartMetric === "chats") && (
                  <>
                    {/* AI chats area (Cyan) */}
                    <path 
                      d="M 40 170 L 140 130 L 240 90 L 340 115 L 440 65 L 540 40 L 640 25 L 640 170 Z" 
                      fill="url(#cyan-glow)" 
                    />
                    <path 
                      d="M 40 170 L 140 130 L 240 90 L 340 115 L 440 65 L 540 40 L 640 25" 
                      fill="none" 
                      stroke="#00f0ff" 
                      strokeWidth="2.5" 
                      strokeLinecap="round"
                    />
                    {/* Points on line */}
                    {[
                      {x:140, y:130, val:24}, {x:240, y:90, val:38}, {x:340, y:115, val:30},
                      {x:440, y:65, val:55}, {x:540, y:40, val:68}, {x:640, y:25, val:92}
                    ].map((pt, i) => (
                      <circle key={i} cx={pt.x} cy={pt.y} r="3.5" fill="#0c0a09" stroke="#00f0ff" strokeWidth="2" />
                    ))}
                  </>
                )}

                {(chartMetric === "all" || chartMetric === "sandbox") && (
                  <>
                    {/* Sandbox compilations area (Pink/Rose) */}
                    <path 
                      d="M 40 170 L 140 150 L 240 120 L 340 135 L 440 95 L 540 85 L 640 60 L 640 170 Z" 
                      fill="url(#pink-glow)" 
                    />
                    <path 
                      d="M 40 170 L 140 150 L 240 120 L 340 135 L 440 95 L 540 85 L 640 60" 
                      fill="none" 
                      stroke="#ec4899" 
                      strokeWidth="2.5" 
                      strokeLinecap="round"
                    />
                    {[
                      {x:140, y:150, val:15}, {x:240, y:120, val:29}, {x:340, y:135, val:22},
                      {x:440, y:95, val:45}, {x:540, y:85, val:50}, {x:640, y:60, val:64}
                    ].map((pt, i) => (
                      <circle key={i} cx={pt.x} cy={pt.y} r="3.5" fill="#0c0a09" stroke="#ec4899" strokeWidth="2" />
                    ))}
                  </>
                )}

                {/* X-Axis labels (Days of week) */}
                {[
                  {x:40, label:"Mon"}, {x:140, label:"Tue"}, {x:240, label:"Wed"}, 
                  {x:340, label:"Thu"}, {x:440, label:"Fri"}, {x:540, label:"Sat"}, {x:640, label:"Sun"}
                ].map((pt, i) => (
                  <text key={i} x={pt.x} y="195" textAnchor="middle" className="fill-gray-500 font-mono text-[9px]">{pt.label}</text>
                ))}
              </svg>
            </div>

            {/* Custom Legend */}
            <div className="flex gap-4 border-t border-gray-900 pt-4 mt-2 justify-end text-[10px] font-mono text-gray-400">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#00f0ff]" />
                <span>AI Tutor Inquiries</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#ec4899]" />
                <span>Sandbox Run Telemetry</span>
              </div>
            </div>
          </div>

          {/* Live System Analysis Bento Grid (Website Analysis) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Live Frequency Oscillator */}
            <div className="bg-cyber-card border border-gray-800 p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between shadow-lg shadow-black/35">
              <div>
                <h4 className="font-mono text-[10px] text-cyan-400 uppercase tracking-widest font-bold">Uplink Load Oscillator</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">Live telemetry wave density index</p>
              </div>
              <div className="my-4 h-16 w-full flex items-center justify-center">
                <svg className="w-full h-full text-cyan-500 overflow-visible" viewBox="0 0 200 40">
                  <path
                    d="M 0 20 Q 25 5, 50 20 T 100 20 T 150 20 T 200 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="animate-pulse"
                  />
                  <path
                    d="M 0 20 Q 25 35, 50 20 T 100 20 T 150 20 T 200 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                    opacity="0.5"
                  />
                </svg>
              </div>
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-gray-400">Spectrum Lock:</span>
                <span className="text-cyan-400 animate-pulse">98.42 GHz</span>
              </div>
            </div>

            {/* Curriculum Completion Index */}
            <div className="bg-cyber-card border border-gray-800 p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between shadow-lg shadow-black/35">
              <div>
                <h4 className="font-mono text-[10px] text-pink-400 uppercase tracking-widest font-bold">Curriculum Completion Index</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">Ratio of completed modules by all cadets</p>
              </div>
              <div className="my-3 flex items-center justify-center gap-4">
                <div className="relative h-16 w-16 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-gray-800"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-pink-500"
                      strokeDasharray="72, 100"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <span className="absolute text-xs font-mono font-bold text-white">72%</span>
                </div>
                <div className="space-y-1 font-mono text-[10px]">
                  <p className="text-white">Completed: 148</p>
                  <p className="text-gray-500">Unresolved: 58</p>
                </div>
              </div>
              <div className="flex justify-between items-center text-xs font-mono border-t border-gray-900 pt-2">
                <span className="text-gray-400">Total Bounty Paid:</span>
                <span className="text-pink-400">{totalExp} EXP</span>
              </div>
            </div>

            {/* Live active connection index */}
            <div className="bg-cyber-card border border-gray-800 p-5 rounded-2xl relative overflow-hidden flex flex-col justify-between shadow-lg shadow-black/35">
              <div>
                <h4 className="font-mono text-[10px] text-purple-400 uppercase tracking-widest font-bold">Online Cadets Monitor</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">Live active channels with orbital base</p>
              </div>
              <div className="my-4 flex items-baseline gap-2 justify-center">
                <span className="text-5xl font-extrabold font-display text-white tracking-tight">
                  {Math.max(1, Math.round(totalCadets * 0.4))}
                </span>
                <span className="text-xs text-green-400 font-mono flex items-center gap-1 animate-pulse">
                  <span className="h-2 w-2 rounded-full bg-green-500" /> Active Now
                </span>
              </div>
              <div className="flex justify-between items-center text-xs font-mono border-t border-gray-900 pt-2">
                <span className="text-gray-400">Ping Latency:</span>
                <span className="text-purple-400">~42ms</span>
              </div>
            </div>
          </div>

          {/* SPLIT LAYOUT: LEFT = Issues Panel, RIGHT = Activities Logs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Box: Issues to be Addressed / Assistance Tickets (7/12 column) */}
            <div className="lg:col-span-7 bg-cyber-card rounded-2xl border border-gray-800 p-6 flex flex-col justify-between h-[450px]">
              <div>
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-900">
                  <div>
                    <h3 className="font-display text-sm font-bold text-gray-200 flex items-center gap-2">
                      <LifeBuoy className="h-4 w-4 text-pink-400" />
                      Assistance Tickets Desk (Issues to Address)
                    </h3>
                    <p className="text-[11px] text-gray-400">Student help logs and platform bug notifications</p>
                  </div>
                  <span className="font-mono text-[10px] bg-pink-950/30 text-pink-400 border border-pink-900/40 px-2 py-0.5 rounded font-bold">
                    {openTicketsCount} Unresolved
                  </span>
                </div>

                {/* Ticket rows scrollable list */}
                <div className="space-y-3 overflow-y-auto max-h-[300px] pr-1">
                  {tickets.length === 0 ? (
                    <div className="text-center py-12 text-xs text-gray-600 font-mono">
                      📡 No cadet issues reported yet. Uplink stream clear.
                    </div>
                  ) : (
                    tickets.map((t) => (
                      <div 
                        key={t.id} 
                        className="p-3.5 bg-gray-950/50 border border-gray-900 hover:border-gray-800 rounded-xl transition-all flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1 max-w-[75%]">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-mono font-bold text-cyan-400">
                              @{t.username}
                            </span>
                            <span className="h-1 w-1 bg-gray-700 rounded-full" />
                            <span className="text-[8px] font-mono text-gray-500">
                              {new Date(t.createdAt).toLocaleDateString()}
                            </span>
                            <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                              t.category === "Code Bug" 
                                ? "bg-red-950/40 text-red-400 border border-red-900/40" 
                                : t.category === "Platform Issue"
                                  ? "bg-amber-950/40 text-amber-400 border border-amber-900/40"
                                  : t.category === "Feedback"
                                    ? "bg-purple-950/40 text-purple-400 border border-purple-900/40"
                                    : "bg-blue-950/40 text-blue-400 border border-blue-900/40"
                            }`}>
                              {t.category}
                            </span>
                          </div>
                          
                          <h4 className="text-xs font-semibold text-gray-200">{t.title}</h4>
                          <p className="text-[11px] text-gray-400 line-clamp-1">{t.description}</p>
                          
                          {t.adminNotes && (
                            <p className="text-[10px] font-mono text-pink-400/80 bg-pink-950/10 p-1.5 rounded border border-pink-900/20 italic">
                              <strong>Note:</strong> {t.adminNotes}
                            </p>
                          )}
                        </div>

                        {/* Status badge or resolve trigger */}
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider ${
                            t.status === "Resolved" 
                              ? "bg-green-950/40 text-green-400 border border-green-900/40" 
                              : t.status === "In Progress"
                                ? "bg-yellow-950/40 text-yellow-400 border border-yellow-900/40"
                                : "bg-red-950/40 text-red-400 border border-red-900/40 animate-pulse"
                          }`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${
                              t.status === "Resolved" ? "bg-green-500" : t.status === "In Progress" ? "bg-yellow-500" : "bg-red-500"
                            }`} />
                            {t.status}
                          </span>
                          
                          <button
                            onClick={() => openTicketManager(t)}
                            className="text-[9px] font-mono text-cyan-400 hover:text-cyan-300 underline flex items-center gap-1"
                          >
                            <Eye className="h-3 w-3" /> Handle
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Right Box: Recent activities list / The things going on (5/12 column) */}
            <div className="lg:col-span-5 bg-cyber-card rounded-2xl border border-gray-800 p-6 flex flex-col justify-between h-[450px]">
              <div>
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-b-gray-900">
                  <div>
                    <h3 className="font-display text-sm font-bold text-gray-200 flex items-center gap-2">
                      <Terminal className="h-4 w-4 text-pink-400" />
                      Uplink Core Activities (Things Going On)
                    </h3>
                    <p className="text-[11px] text-gray-400">Live operational events tracked across the orbit</p>
                  </div>
                </div>

                {/* Filter Selector tabs */}
                <div className="flex gap-1 bg-gray-950/40 p-1 rounded-lg border border-gray-900 mb-3 text-[9px] font-mono font-bold">
                  <button 
                    onClick={() => setActivityFilter("all")}
                    className={`flex-1 py-1 rounded transition-all ${activityFilter === "all" ? "bg-pink-950/50 text-pink-400 border border-pink-900/30" : "text-gray-500"}`}
                  >
                    All
                  </button>
                  <button 
                    onClick={() => setActivityFilter("registration")}
                    className={`flex-1 py-1 rounded transition-all ${activityFilter === "registration" ? "bg-pink-950/50 text-pink-400 border border-pink-900/30" : "text-gray-500"}`}
                  >
                    Signups
                  </button>
                  <button 
                    onClick={() => setActivityFilter("lesson_complete")}
                    className={`flex-1 py-1 rounded transition-all ${activityFilter === "lesson_complete" ? "bg-pink-950/50 text-pink-400 border border-pink-900/30" : "text-gray-500"}`}
                  >
                    Lessons
                  </button>
                  <button 
                    onClick={() => setActivityFilter("ai_chat")}
                    className={`flex-1 py-1 rounded transition-all ${activityFilter === "ai_chat" ? "bg-pink-950/50 text-pink-400 border border-pink-900/30" : "text-gray-500"}`}
                  >
                    Chats
                  </button>
                </div>

                {/* Log terminal */}
                <div className="space-y-2.5 overflow-y-auto max-h-[250px] pr-1 font-mono text-[10px]">
                  {filteredActivities.length === 0 ? (
                    <div className="text-center py-12 text-gray-600 italic">
                      No matching activity signals caught in orbit.
                    </div>
                  ) : (
                    filteredActivities.map((act) => (
                      <div key={act.id} className="flex gap-2 items-start text-gray-300">
                        <span className="text-pink-500 text-xs shrink-0">{`>`}</span>
                        <div className="flex-1 leading-relaxed">
                          <span className="text-gray-500 mr-1.5">[{new Date(act.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}]</span>
                          <span>{act.message}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
              
              <div className="pt-4 border-t border-gray-900 flex justify-between items-center text-[9px] font-mono text-gray-500">
                <span>Core Telemetry: Uplink Safe</span>
                <span>Signal rate: ~1.2 Hz</span>
              </div>
            </div>

          </div>

          {/* Security Log Telemetry Warnings */}
          <div className="bg-cyber-card rounded-2xl border border-gray-800 p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="h-5 w-5 text-yellow-500 animate-pulse" />
              <h3 className="font-display text-sm font-bold text-gray-200">Mainframe Core Security Notice</h3>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              As a direct directive of Future coders Security Protocols, only authorized personnel classified as ADMIN or SUPER ADMIN roles can access this administration dashboard. Ensure password databases are shielded and do not share root credentials outside the command deck. Action logs are persistent and permanently cataloged.
            </p>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 2. User Control Matrix */}
      {activeTab === "users" && (
        <div className="bg-cyber-card rounded-xl border border-gray-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-800 bg-gray-950/20 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-gray-200">User accounts database log</h2>
            <span className="font-mono text-xs text-gray-400">{users.length} active nodes in mainframe</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-800 bg-gray-950/10 font-mono text-[11px] text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-4">Username</th>
                  <th className="px-6 py-4">Auth Email</th>
                  <th className="px-6 py-4">Role System</th>
                  <th className="px-6 py-4">Level (EXP)</th>
                  <th className="px-6 py-4 text-right">Emergency Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/80 text-sm">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-900/20 transition-colors">
                    <td className="px-6 py-4 font-medium text-white">
                      <div className="flex items-center gap-2">
                        {u.role === "superadmin" && <ShieldAlert className="h-4 w-4 text-pink-400 shrink-0" />}
                        {u.role === "admin" && <Shield className="h-4 w-4 text-purple-400 shrink-0" />}
                        <span className="truncate max-w-[150px]">{u.username}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-gray-300">
                      {u.email || <span className="text-gray-600 italic">No Email Attached</span>}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase tracking-wider ${
                        u.role === "superadmin" 
                          ? "bg-pink-950/40 text-pink-400 border border-pink-900/50" 
                          : u.role === "admin" 
                            ? "bg-purple-950/40 text-purple-400 border border-purple-900/50" 
                            : "bg-cyan-950/40 text-cyan-400 border border-cyan-900/50"
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-gray-300">
                      Level {u.level} <span className="text-[11px] text-gray-500">({u.exp} XP)</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* 360 Student Progress Viewer Button */}
                        <button
                          onClick={() => setViewingStudentProgress(u)}
                          title="Open Student 360 Progress Analyzer"
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-cyan-950/20 text-cyan-400 border border-cyan-900/45 hover:bg-cyan-950/50 hover:text-cyan-300 text-xs font-bold transition-all cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Progress</span>
                        </button>

                        {/* Direct Messenger Launcher Button */}
                        <button
                          onClick={() => {
                            setSelectedChatUserId(u.id);
                            setActiveTab("chat");
                          }}
                          title="Open Direct Message Session"
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-pink-950/20 text-pink-400 border border-pink-900/45 hover:bg-pink-950/50 hover:text-pink-300 text-xs font-bold transition-all cursor-pointer"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span>Chat</span>
                        </button>

                        {/* Promote or Demote button */}
                        {u.role === "student" && (
                          <button
                            onClick={() => handleUpdateRole(u.id, "admin")}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-purple-950/30 text-purple-400 border border-purple-900/30 hover:bg-purple-950/60 hover:text-purple-300 text-xs font-bold font-display transition-colors cursor-pointer"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            Promote
                          </button>
                        )}
                        {u.role === "admin" && (
                          <button
                            onClick={() => handleUpdateRole(u.id, "student")}
                            disabled={u.id === "admin-super"}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-gray-900 text-gray-400 border border-gray-800 hover:border-gray-700 hover:text-gray-200 text-xs font-bold font-display transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            <UserMinus className="h-3.5 w-3.5" />
                            Demote
                          </button>
                        )}

                        {/* Delete Student completely */}
                        <button
                          onClick={() => handleDeleteUser(u.id, u.username)}
                          disabled={u.id === "admin-super" || u.role === "superadmin"}
                          title="Vaporize account from core database"
                          className="p-1.5 rounded border border-gray-850 hover:border-red-950 text-gray-500 hover:text-red-400 hover:bg-red-950/10 transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 3. Curriculum Reactor (Add / Edit / Delete Lessons) */}
      {activeTab === "lessons" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Lesson Editor Form (Left 1 Span or Right 2 Spans) */}
          <div className="lg:col-span-1 bg-cyber-card rounded-xl border border-gray-800 p-6 h-fit">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-base font-bold text-gray-200 flex items-center gap-2">
                {editingLessonId ? <Edit3 className="h-4 w-4 text-cyan-400" /> : <Plus className="h-4 w-4 text-cyan-400" />}
                {editingLessonId ? "Calibrate Lesson" : "Compile Lesson"}
              </h2>
              {editingLessonId && (
                <button
                  onClick={() => {
                    setEditingLessonId(null);
                    setLessonForm({
                      title: "",
                      module: "",
                      difficulty: "Beginner",
                      shortDesc: "",
                      fullContent: "",
                      codeTemplate: "",
                      codeLanguage: "html",
                      points: 100,
                      quizJson: "[]"
                    });
                  }}
                  className="p-1 text-gray-400 hover:text-gray-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <form onSubmit={handleSaveLesson} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Lesson Title</label>
                <input
                  type="text"
                  required
                  value={lessonForm.title}
                  onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                  placeholder="e.g. Teleportation Pad Ignition"
                  className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3.5 py-2 text-white outline-none focus:border-cyan-500/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Module Category</label>
                  <input
                    type="text"
                    required
                    value={lessonForm.module}
                    onChange={(e) => setLessonForm({ ...lessonForm, module: e.target.value })}
                    placeholder="HTML Basics"
                    className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-white outline-none focus:border-cyan-500/60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Engine Language</label>
                  <select
                    value={lessonForm.codeLanguage}
                    onChange={(e) => setLessonForm({ ...lessonForm, codeLanguage: e.target.value })}
                    className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-white outline-none focus:border-cyan-500/60"
                  >
                    <option value="html">HTML</option>
                    <option value="css">CSS</option>
                    <option value="javascript">JavaScript</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Difficulty Tier</label>
                  <select
                    value={lessonForm.difficulty}
                    onChange={(e) => setLessonForm({ ...lessonForm, difficulty: e.target.value as any })}
                    className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-white outline-none focus:border-cyan-500/60"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Points Bounty</label>
                  <input
                    type="number"
                    required
                    value={lessonForm.points}
                    onChange={(e) => setLessonForm({ ...lessonForm, points: Number(e.target.value) })}
                    className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-white outline-none focus:border-cyan-500/60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Mission Briefing (Short description)</label>
                <textarea
                  required
                  rows={2}
                  value={lessonForm.shortDesc}
                  onChange={(e) => setLessonForm({ ...lessonForm, shortDesc: e.target.value })}
                  placeholder="Provide a rapid overview for the Cadet board."
                  className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3.5 py-2 text-white outline-none focus:border-cyan-500/60 resize-none text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Mission Core Intel (Markdown text content)</label>
                <textarea
                  required
                  rows={4}
                  value={lessonForm.fullContent}
                  onChange={(e) => setLessonForm({ ...lessonForm, fullContent: e.target.value })}
                  placeholder="Explain details in simple, friendly, futuristic language..."
                  className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3.5 py-2 text-white outline-none focus:border-cyan-500/60 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Starter Code Sandbox Template</label>
                <textarea
                  rows={3}
                  value={lessonForm.codeTemplate}
                  onChange={(e) => setLessonForm({ ...lessonForm, codeTemplate: e.target.value })}
                  placeholder="<h1>Starter tags</h1>"
                  className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3.5 py-2 text-white outline-none focus:border-cyan-500/60 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Rich Video Uplink (Optional Video URL)</label>
                <input
                  type="text"
                  value={lessonForm.videoUrl}
                  onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                  placeholder="e.g. YouTube or direct video link (https://...)"
                  className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3.5 py-2 text-white outline-none focus:border-cyan-500/60 text-xs animate-fade-in"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Intel Hologram Image (Optional Picture URL)</label>
                <input
                  type="text"
                  value={lessonForm.imageUrl}
                  onChange={(e) => setLessonForm({ ...lessonForm, imageUrl: e.target.value })}
                  placeholder="e.g. Direct image address (https://...)"
                  className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3.5 py-2 text-white outline-none focus:border-cyan-500/60 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">External Resource Link URL</label>
                  <input
                    type="text"
                    value={lessonForm.linkUrl}
                    onChange={(e) => setLessonForm({ ...lessonForm, linkUrl: e.target.value })}
                    placeholder="https://developer.mozilla.org/..."
                    className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-white outline-none focus:border-cyan-500/60 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Link Action Title</label>
                  <input
                    type="text"
                    value={lessonForm.linkTitle}
                    onChange={(e) => setLessonForm({ ...lessonForm, linkTitle: e.target.value })}
                    placeholder="e.g. MDN Documentation Reference"
                    className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-white outline-none focus:border-cyan-500/60 text-xs"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider">Quiz Questions (JSON Schema)</label>
                  <span className="text-[9px] text-gray-500 font-mono">[{`{"question":"", "options":[], "correctAnswer":0}`}]</span>
                </div>
                <textarea
                  rows={4}
                  value={lessonForm.quizJson}
                  onChange={(e) => setLessonForm({ ...lessonForm, quizJson: e.target.value })}
                  placeholder="Write a valid JSON array of questions..."
                  className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3.5 py-2 text-white outline-none focus:border-cyan-500/60 font-mono text-[11px]"
                />
              </div>

              <button
                id="admin-btn-save-lesson"
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-bold font-display shadow-lg shadow-pink-600/20 transition-colors disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {isSubmitting ? "Compiling Logic..." : editingLessonId ? "Apply Modifications" : "Launch Lesson to Orbit"}
              </button>
            </form>
          </div>

          {/* Current Curriculum Overview (Right 2 Spans) */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-display text-base font-bold text-gray-200">Active Curriculum Mission Logs</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lessons.map((lesson) => (
                <div key={lesson.id} className="bg-cyber-card border border-gray-800 hover:border-gray-700 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider">{lesson.module}</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                        lesson.difficulty === "Beginner" 
                          ? "bg-green-950/40 text-green-400 border border-green-900/40" 
                          : lesson.difficulty === "Intermediate"
                            ? "bg-yellow-950/40 text-yellow-400 border border-yellow-900/40"
                            : "bg-red-950/40 text-red-400 border border-red-900/40"
                      }`}>{lesson.difficulty}</span>
                    </div>

                    <h3 className="font-display text-sm font-bold text-white mb-2">{lesson.title}</h3>
                    <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-4">{lesson.shortDesc}</p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-800/60 mt-auto">
                    <span className="font-mono text-xs text-gray-400">{lesson.points} EXP Bounty</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEditLesson(lesson)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-gray-900 text-cyan-400 border border-gray-800 hover:border-cyan-800/40 hover:bg-cyan-950/10 text-xs font-bold font-display transition-colors"
                      >
                        <Edit3 className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteLesson(lesson.id, lesson.title)}
                        className="p-1.5 rounded border border-gray-800 hover:border-red-900 text-gray-500 hover:text-red-400 hover:bg-red-950/10 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* TAB CONTENT: 4. Student Direct Chat Suite */}
      {activeTab === "chat" && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Subspace Mode Switcher */}
          <div className="flex bg-gray-950/40 p-1 border border-gray-900 rounded-xl max-w-md shrink-0">
            <button
              onClick={() => setChatMode("admin")}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 cursor-pointer ${
                chatMode === "admin"
                  ? "bg-pink-600 text-white shadow-md shadow-pink-600/10"
                  : "text-gray-400 hover:text-gray-200"
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              Direct Admin Terminal
            </button>
            <button
              onClick={() => setChatMode("wiretap")}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 cursor-pointer ${
                chatMode === "wiretap"
                  ? "bg-pink-600 text-white shadow-md shadow-pink-600/10"
                  : "text-gray-400 hover:text-gray-200"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Subspace Channel Wiretap
            </button>
          </div>

          {chatMode === "admin" ? (
            /* Normal student-admin direct messaging grid */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[600px]">
              {/* Left Student selection sidebar (4/12 columns) */}
              <div className="lg:col-span-4 bg-cyber-card rounded-2xl border border-gray-800 p-5 flex flex-col h-full overflow-hidden">
                <div className="mb-4">
                  <h3 className="font-display text-sm font-bold text-gray-200 flex items-center gap-2">
                    <Users className="h-4 w-4 text-pink-400" />
                    Student Subspace Channels
                  </h3>
                  <p className="text-[11px] text-gray-500 mt-0.5">Select a cadet node to establish a persistent link</p>
                </div>

                {/* Students list scrollable */}
                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                  {users.filter(u => u.role === "student").length === 0 ? (
                    <div className="text-center py-12 text-xs text-gray-600 font-mono italic">
                      No student cadets found in system orbit.
                    </div>
                  ) : (
                    users.filter(u => u.role === "student").map((std) => {
                      const isSelected = selectedChatUserId === std.id;
                      return (
                        <button
                          key={std.id}
                          onClick={() => setSelectedChatUserId(std.id)}
                          className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                            isSelected 
                              ? "bg-pink-950/20 border-pink-500/40 text-white" 
                              : "bg-gray-950/20 border-gray-900 text-gray-400 hover:text-gray-200 hover:border-gray-800"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                              isSelected ? "bg-pink-650/30 text-pink-400 font-bold" : "bg-gray-900 text-gray-500"
                            }`}>
                              {std.username.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="truncate">
                              <p className="font-medium text-xs font-mono text-gray-200">@{std.username}</p>
                              <p className="text-[10px] text-gray-500 truncate">Level {std.level} Cadet ({std.exp} XP)</p>
                            </div>
                          </div>

                          {isSelected && (
                            <span className="h-2 w-2 rounded-full bg-pink-500 animate-ping" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Active Conversation space (8/12 columns) */}
              <div className="lg:col-span-8 bg-cyber-card rounded-2xl border border-gray-800 p-5 flex flex-col h-full overflow-hidden">
                {selectedChatUserId ? (
                  <>
                    {/* Active chat header */}
                    <div className="pb-3 border-b border-b-gray-900 flex items-center justify-between shrink-0">
                      <div className="flex items-center gap-2.5">
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                        </span>
                        <div>
                          <h4 className="font-mono text-xs font-bold text-white uppercase tracking-wider">
                            Active Link: @{users.find(u => u.id === selectedChatUserId)?.username || "Cadet"}
                          </h4>
                          <p className="text-[10px] text-gray-500">Real-time admin encryption active • Polling 1/3 Hz</p>
                        </div>
                      </div>

                      {/* Diagnostic details quick link */}
                      <button
                        onClick={() => {
                          const foundUser = users.find(u => u.id === selectedChatUserId);
                          if (foundUser) setViewingStudentProgress(foundUser);
                        }}
                        className="flex items-center gap-1 px-2.5 py-1 text-[10px] bg-cyan-950/35 text-cyan-400 border border-cyan-900/40 rounded hover:bg-cyan-950/60 font-mono transition-colors cursor-pointer"
                      >
                        <Eye className="h-3 w-3" /> Inspect Progress Dashboard
                      </button>
                    </div>

                    {/* Messages stream panel */}
                    <div className="flex-1 overflow-y-auto my-4 space-y-3 pr-1 bg-gray-950/20 rounded-xl p-3 border border-gray-900/40">
                      {chatMessages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center p-8 text-gray-600">
                          <MessageSquare className="h-8 w-8 mb-2 opacity-30" />
                          <p className="font-mono text-xs">No subspace transmissions logged.</p>
                          <p className="text-[10px] text-gray-700 mt-1">Initiate conversation by typing a broadcast below.</p>
                        </div>
                      ) : (
                        chatMessages.map((msg) => {
                          const isMe = msg.senderId === currentUser.id;
                          return (
                            <div 
                              key={msg.id} 
                              className={`flex flex-col max-w-[80%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                            >
                              <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                                isMe 
                                  ? 'bg-pink-650 text-white rounded-br-none' 
                                  : 'bg-gray-900 text-gray-200 border border-gray-850 rounded-bl-none'
                              }`}>
                                {msg.text}
                              </div>
                              <span className="text-[8px] font-mono text-gray-500 mt-1">
                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Send Message Input form */}
                    <form onSubmit={handleSendMessage} className="flex gap-2.5 items-center shrink-0">
                      <input
                        type="text"
                        required
                        value={newMessageInput}
                        onChange={(e) => setNewMessageInput(e.target.value)}
                        placeholder={`Transmit message encrypt to cadet @${users.find(u => u.id === selectedChatUserId)?.username}...`}
                        className="flex-1 text-xs bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-pink-500/50"
                      />
                      <button
                        id="admin-chat-send-btn"
                        type="submit"
                        disabled={isSendingMessage || !newMessageInput.trim()}
                        className="p-3 bg-pink-600 hover:bg-pink-500 text-white rounded-xl transition-all disabled:opacity-40 shrink-0 flex items-center justify-center cursor-pointer shadow-lg shadow-pink-600/10"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 text-gray-600">
                    <Terminal className="h-12 w-12 mb-3 text-pink-400/20 animate-pulse" />
                    <h4 className="font-display font-bold text-gray-300">Student Space Communication Deck</h4>
                    <p className="text-xs text-gray-500 mt-1.5 max-w-sm">
                      Select an active cadet node from the telemetry list on the left to initialize direct high-priority direct communications.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Wiretap auditing console grid */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[600px]">
              {/* Left Active Conversations list (4/12 columns) */}
              <div className="lg:col-span-4 bg-cyber-card rounded-2xl border border-gray-800 p-5 flex flex-col h-full overflow-hidden">
                <div className="mb-4">
                  <h3 className="font-display text-sm font-bold text-gray-200 flex items-center gap-2">
                    <Activity className="h-4 w-4 text-purple-400" />
                    Active Chat Pipelines
                  </h3>
                  <p className="text-[11px] text-gray-500 mt-0.5">Select a pipeline node to inspect private packets</p>
                </div>

                {/* Conversations list scrollable */}
                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                  {conversations.length === 0 ? (
                    <div className="text-center py-12 text-xs text-gray-600 font-mono italic">
                      No active user-to-user channels detected.
                    </div>
                  ) : (
                    conversations.map((conv) => {
                      const isSelected = selectedConversation?.pair === conv.pair;
                      return (
                        <button
                          key={conv.pair}
                          onClick={() => {
                            setSelectedConversation(conv);
                            setWiretapMessages([]);
                          }}
                          className={`w-full text-left p-3 rounded-xl border transition-all flex flex-col gap-2 cursor-pointer ${
                            isSelected 
                              ? "bg-purple-950/20 border-purple-500/40 text-white" 
                              : "bg-gray-950/20 border-gray-900 text-gray-400 hover:text-gray-200 hover:border-gray-800"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-xs font-mono text-purple-300">
                              @{conv.userAName} ⇆ @{conv.userBName}
                            </span>
                            <span className="text-[8px] font-mono text-gray-500">
                              {new Date(conv.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-400 truncate italic">
                            Last message: "{conv.lastMessage}"
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right auditing message view (8/12 columns) */}
              <div className="lg:col-span-8 bg-cyber-card rounded-2xl border border-gray-800 p-5 flex flex-col h-full overflow-hidden">
                {selectedConversation ? (
                  <>
                    {/* Header */}
                    <div className="pb-3 border-b border-b-gray-900 flex items-center justify-between shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-purple-500"></span>
                        </span>
                        <div>
                          <h4 className="font-mono text-xs font-bold text-white uppercase tracking-wider">
                            Wiretap Monitor: @{selectedConversation.userAName} ⇆ @{selectedConversation.userBName}
                          </h4>
                          <p className="text-[10px] text-gray-500">Live Read-Only Wire Audit Stream • Polling 1/3 Hz</p>
                        </div>
                      </div>
                      <span className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-purple-950/45 text-purple-400 border border-purple-900/30 font-mono text-[9px] uppercase font-bold">
                        <ShieldCheck className="h-3 w-3" /> Secure Packet Audit
                      </span>
                    </div>

                    {/* Messages list */}
                    <div className="flex-1 overflow-y-auto my-4 space-y-3 pr-1 bg-gray-950/20 rounded-xl p-3 border border-gray-900/40">
                      {wiretapMessages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center p-8 text-gray-600">
                          <MessageSquare className="h-8 w-8 mb-2 opacity-30 text-purple-400" />
                          <p className="font-mono text-xs">Awaiting wire packet transmission...</p>
                        </div>
                      ) : (
                        wiretapMessages.map((msg) => {
                          const isSenderA = msg.senderId === selectedConversation.userAId;
                          return (
                            <div 
                              key={msg.id} 
                              className={`flex flex-col max-w-[80%] ${isSenderA ? 'mr-auto items-start' : 'ml-auto items-end'}`}
                            >
                              <span className="text-[9px] font-mono text-purple-400 mb-0.5">
                                @{msg.senderName}
                              </span>
                              <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                                isSenderA 
                                  ? 'bg-gray-900 text-gray-200 border border-gray-800 rounded-tl-none' 
                                  : 'bg-indigo-950/30 text-indigo-200 border border-indigo-900/40 rounded-tr-none'
                              }`}>
                                <p className="whitespace-pre-wrap">{msg.text}</p>
                              </div>
                              <span className="font-mono text-[8px] text-gray-500 mt-1">
                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>

                    <div className="p-3 bg-purple-950/10 border border-purple-900/20 rounded-xl flex items-center gap-2.5 shrink-0">
                      <AlertTriangle className="h-4 w-4 text-purple-400 shrink-0" />
                      <p className="text-[10px] text-gray-400 leading-relaxed">
                        Security Notice: You are accessing subspace communications in audit mode. This terminal has zero-interaction parameters; you cannot inject messages into a private Cadet-to-Cadet link.
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 text-gray-600">
                    <Activity className="h-12 w-12 mb-3 text-purple-400/20 animate-pulse" />
                    <h4 className="font-display font-bold text-gray-300">Encryption Tunnel Intercept Deck</h4>
                    <p className="text-xs text-gray-500 mt-1.5 max-w-sm">
                      Select an active conversation pipeline on the left to intercept and review secure messaging telemetry data.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: 5. Exhibition Manager */}
      {activeTab === "exhibition" && (
        <div className="space-y-8 animate-fade-in">
          
          {/* Header Description */}
          <div className="p-6 bg-gradient-to-r from-pink-950/20 via-cyber-card to-cyber-card rounded-2xl border border-pink-900/40 shadow-lg">
            <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Film className="h-5 w-5 text-pink-400" />
              Exhibition Uploads & Notice Desk
            </h3>
            <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
              This space lets you manage materials displayed to public visitors and guests. Add introductory videos, highlight screenshots of the code editor, or write announcements. Stale materials can be permanently deleted below.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Upload Form (5/12 columns) */}
            <div className="lg:col-span-5 bg-cyber-card rounded-2xl border border-gray-800 p-6">
              <h4 className="font-display text-sm font-bold text-white mb-4 flex items-center gap-2">
                <PlusCircle className="h-4 w-4 text-cyan-400" />
                Upload New Exhibition Item
              </h4>

              <form onSubmit={handleAddExhibit} className="space-y-5">
                
                {/* Type Selection */}
                <div>
                  <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-2">Item Type</label>
                  <div className="grid grid-cols-3 gap-2 bg-gray-950 p-1 rounded-xl border border-gray-800">
                    <button
                      type="button"
                      onClick={() => setNewExhibitForm({ ...newExhibitForm, type: "video" })}
                      className={`py-2 rounded-lg text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                        newExhibitForm.type === "video"
                          ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                          : "text-gray-400 hover:text-white border border-transparent"
                      }`}
                    >
                      <Film className="h-4 w-4" />
                      <span>Video</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setNewExhibitForm({ ...newExhibitForm, type: "picture" })}
                      className={`py-2 rounded-lg text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                        newExhibitForm.type === "picture"
                          ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                          : "text-gray-400 hover:text-white border border-transparent"
                      }`}
                    >
                      <Image className="h-4 w-4" />
                      <span>Picture</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setNewExhibitForm({ ...newExhibitForm, type: "note" })}
                      className={`py-2 rounded-lg text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                        newExhibitForm.type === "note"
                          ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                          : "text-gray-400 hover:text-white border border-transparent"
                      }`}
                    >
                      <FileText className="h-4 w-4" />
                      <span>Note</span>
                    </button>
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-2">Display Title</label>
                  <input
                    type="text"
                    required
                    value={newExhibitForm.title}
                    onChange={(e) => setNewExhibitForm({ ...newExhibitForm, title: e.target.value })}
                    className="w-full text-xs bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-cyan-500/50"
                    placeholder="e.g. Workspace Tutorial Tour"
                  />
                </div>

                {/* Source Selection & File Upload */}
                {newExhibitForm.type !== "note" && (
                  <div>
                    <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-2">Media Source Mode</label>
                    <div className="grid grid-cols-2 gap-2 bg-gray-950 p-1 rounded-xl border border-gray-800 mb-4">
                      <button
                        type="button"
                        id="btn-source-upload"
                        onClick={() => {
                          setUploadSourceMode("upload");
                          setNewExhibitForm((prev) => ({ ...prev, url: "" }));
                          setUploadedFileName("");
                        }}
                        className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          uploadSourceMode === "upload"
                            ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                            : "text-gray-400 hover:text-white border border-transparent"
                        }`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Upload from Device</span>
                      </button>

                      <button
                        type="button"
                        id="btn-source-url"
                        onClick={() => {
                          setUploadSourceMode("url");
                          setNewExhibitForm((prev) => ({ ...prev, url: "" }));
                          setUploadedFileName("");
                        }}
                        className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          uploadSourceMode === "url"
                            ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                            : "text-gray-400 hover:text-white border border-transparent"
                        }`}
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                        <span>External Link / URL</span>
                      </button>
                    </div>

                    {/* Drag-drop file input or standard file upload */}
                    {uploadSourceMode === "upload" ? (
                      <div className="space-y-2">
                        <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">
                          Select {newExhibitForm.type === "video" ? "Video" : "Picture"} File
                        </label>
                        <div id="file-upload-zone" className="relative border border-dashed border-gray-800 hover:border-cyan-500/40 bg-gray-950 rounded-xl p-6 transition-colors flex flex-col items-center justify-center text-center group cursor-pointer">
                          <input
                            type="file"
                            id="file-device-input"
                            accept={newExhibitForm.type === "video" ? "video/*" : "image/*"}
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                          {isUploadingFile ? (
                            <div className="space-y-2">
                              <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent mx-auto" />
                              <span className="text-xs text-gray-400 font-mono">Reading file from storage...</span>
                            </div>
                          ) : uploadedFileName ? (
                            <div className="space-y-1">
                              <CheckCircle className="h-6 w-6 text-emerald-400 mx-auto" />
                              <p className="text-xs font-bold text-white truncate max-w-[280px]">{uploadedFileName}</p>
                              <p className="text-[10px] text-gray-500 font-mono">File loaded successfully (click to replace)</p>
                            </div>
                          ) : (
                            <div className="space-y-1.5">
                              {newExhibitForm.type === "video" ? (
                                <Film className="h-6 w-6 text-gray-500 group-hover:text-cyan-400 transition-colors mx-auto" />
                              ) : (
                                <Image className="h-6 w-6 text-gray-500 group-hover:text-cyan-400 transition-colors mx-auto" />
                              )}
                              <p className="text-xs text-gray-300 font-bold">
                                Click or drag to choose {newExhibitForm.type === "video" ? "video" : "picture"}
                              </p>
                              <p className="text-[9px] text-gray-500">
                                {newExhibitForm.type === "video" ? "MP4, WebM, OGG, MOV (Max 80MB)" : "PNG, JPG, JPEG, GIF, WEBP"}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* File preview box */}
                        {newExhibitForm.url && (
                          <div id="file-preview-container" className="mt-3 p-3 bg-gray-950/60 border border-gray-800 rounded-xl">
                            <p className="text-[10px] font-mono text-cyan-400 mb-2 uppercase tracking-wider">Device Media Preview</p>
                            <div className="relative aspect-video rounded-lg overflow-hidden bg-black border border-gray-900 flex items-center justify-center">
                              {newExhibitForm.type === "video" ? (
                                <video src={newExhibitForm.url} className="w-full h-full object-contain max-h-[160px]" controls />
                              ) : (
                                <img src={newExhibitForm.url} alt="Preview" className="w-full h-full object-cover max-h-[160px]" />
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* URL text input */
                      <div>
                        <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-2">
                          {newExhibitForm.type === "video" ? "YouTube Video URL / ID" : "Direct Image URL (.png / .jpg)"}
                        </label>
                        <input
                          type="text"
                          required
                          value={newExhibitForm.url}
                          onChange={(e) => setNewExhibitForm({ ...newExhibitForm, url: e.target.value })}
                          className="w-full text-xs bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-cyan-500/50"
                          placeholder={
                            newExhibitForm.type === "video" 
                              ? "e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ"
                              : "e.g. https://images.unsplash.com/photo-1555066931-4365d14bab8c"
                          }
                        />
                        <p className="text-[10px] text-gray-500 mt-1">
                          {newExhibitForm.type === "video" 
                            ? "Tip: You can paste the full YouTube browser link or the unique 11-character video ID." 
                            : "Tip: Make sure the image is publicly accessible so guests can view it instantly."}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Description Content */}
                <div>
                  <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-2">
                    {newExhibitForm.type === "note" ? "Announcement Text / Note Content" : "Short Description / Caption"}
                  </label>
                  <textarea
                    required
                    rows={newExhibitForm.type === "note" ? 6 : 3}
                    value={newExhibitForm.content}
                    onChange={(e) => setNewExhibitForm({ ...newExhibitForm, content: e.target.value })}
                    className="w-full text-xs bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-cyan-500/50 resize-none"
                    placeholder={
                      newExhibitForm.type === "note" 
                        ? "Write your address to visitors or general academy notices..."
                        : "Describe what is shown in this video or picture..."
                    }
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-pink-600 hover:bg-pink-500 disabled:opacity-50 text-white font-bold font-display text-xs tracking-wider shadow-lg shadow-pink-600/15 cursor-pointer transition-all"
                >
                  <Plus className="h-4 w-4" />
                  {isSubmitting ? "Uploading Announcement..." : "Publish to Exhibition Gallery"}
                </button>
              </form>
            </div>

            {/* List and Management area (7/12 columns) */}
            <div className="lg:col-span-7 bg-cyber-card rounded-2xl border border-gray-800 p-6 flex flex-col">
              <div className="mb-4">
                <h4 className="font-display text-sm font-bold text-white flex items-center gap-2">
                  <Film className="h-4 w-4 text-pink-400" />
                  Active Public Exhibition Posts ({exhibitions.length})
                </h4>
                <p className="text-xs text-gray-400 mt-1">These items are currently live and visible on the unauthenticated landing page.</p>
              </div>

              {isExhibitionsLoading ? (
                <div className="flex h-48 flex-col items-center justify-center gap-3">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
                  <span className="text-xs text-gray-500 font-mono">Refreshing exhibition inventory...</span>
                </div>
              ) : exhibitions.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-gray-800 rounded-xl bg-gray-950/20 my-auto">
                  <AlertTriangle className="mx-auto h-8 w-8 text-gray-500 mb-2" />
                  <p className="text-xs text-gray-400 italic">No exhibition posts are active.</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
                  {exhibitions.map((item) => (
                    <div 
                      key={item.id}
                      className="p-4 rounded-xl border border-gray-800 bg-gray-950/40 flex items-start justify-between gap-4 hover:border-gray-700 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2.5 rounded-lg bg-gray-950 border border-gray-800 text-cyan-400 shrink-0">
                          {item.type === "video" && <Film className="h-4 w-4" />}
                          {item.type === "picture" && <Image className="h-4 w-4" />}
                          {item.type === "note" && <FileText className="h-4 w-4 text-pink-400" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-[9px] uppercase font-bold text-cyan-400 bg-cyan-950/30 px-1.5 py-0.5 rounded border border-cyan-900/30">
                              {item.type}
                            </span>
                            <span className="text-[10px] text-gray-500 font-mono">
                              {new Date(item.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <h5 className="font-bold text-xs text-white mt-1.5">{item.title}</h5>
                          <p className="text-[11px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                            {item.content}
                          </p>
                          {item.url && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-cyan-500 mt-1 break-all">
                              Source:{" "}
                              <code className="bg-gray-950 px-1 py-0.5 rounded text-[9px] text-gray-400">
                                {item.url.startsWith("data:") 
                                  ? `[Uploaded File: ${item.url.substring(0, 35)}...]` 
                                  : item.url}
                              </code>
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteExhibit(item.id)}
                        className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-950/10 rounded-lg border border-transparent hover:border-red-950 transition-all shrink-0 cursor-pointer"
                        title="Delete exhibition item"
                      >
                        <Trash className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* TAB CONTENT: 6. CyberDB Storage Engine (simulated database with scale endpoints) */}
      {activeTab === "database" && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Engine Header Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-cyber-card border border-gray-800 p-4 rounded-2xl">
              <span className="text-[10px] text-pink-500 font-bold uppercase tracking-wider font-mono">Engine Status</span>
              <div className="flex items-center gap-2 mt-1">
                <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                <h4 className="font-mono text-lg font-black text-white">{dbStats?.status || "INITIALIZING..."}</h4>
              </div>
              <p className="text-[10px] text-gray-500 mt-1">High-Scale JSON Storage Subsystem</p>
            </div>

            <div className="bg-cyber-card border border-gray-800 p-4 rounded-2xl">
              <span className="text-[10px] text-pink-500 font-bold uppercase tracking-wider font-mono">Total Database Rows</span>
              <h4 className="font-mono text-lg font-black text-white mt-1">
                {dbStats?.realUsersCount || "0"}
              </h4>
              <p className="text-[10px] text-gray-500 mt-1">Total registered users count</p>
            </div>

            <div className="bg-cyber-card border border-gray-800 p-4 rounded-2xl">
              <span className="text-[10px] text-pink-500 font-bold uppercase tracking-wider font-mono">Real File Rows</span>
              <h4 className="font-mono text-lg font-black text-white mt-1">
                {dbStats?.realUsersCount || "0"}
              </h4>
              <p className="text-[10px] text-gray-500 mt-1">Local persistent registry database</p>
            </div>

            <div className="bg-cyber-card border border-gray-800 p-4 rounded-2xl">
              <span className="text-[10px] text-pink-500 font-bold uppercase tracking-wider font-mono">Query Latency</span>
              <h4 className="font-mono text-lg font-black text-white mt-1">
                {dbStats?.estimatedLatencyMs || "0"} ms
              </h4>
              <p className="text-[10px] text-gray-500 mt-1">Indexed search index bounds</p>
            </div>
          </div>

          {/* Database Search & Query Terminal */}
          <div className="bg-cyber-card border border-gray-800 rounded-2xl p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="font-display text-sm font-bold text-gray-200 flex items-center gap-2">
                  <Database className="h-4 w-4 text-pink-500" />
                  Persistent Storage Index Query Tool
                </h3>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Execute queries directly against real persistent database rows
                </p>
              </div>

              {/* Refresh buttons */}
              <button
                onClick={fetchDbStats}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-gray-950 hover:bg-gray-900 border border-gray-800 rounded-xl text-gray-400 hover:text-white transition-all cursor-pointer font-mono"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reload Storage Telemetry
              </button>
            </div>

            {/* Query Controls bar */}
            <form onSubmit={handleSearchDB} className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-6 bg-gray-950/40 p-3 rounded-xl border border-gray-900 font-mono">
              <div className="md:col-span-5 relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search by username keyword..."
                  value={dbQuery}
                  onChange={(e) => setDbQuery(e.target.value)}
                  className="w-full text-xs pl-10 pr-4 py-2.5 bg-gray-950 border border-gray-800 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-pink-500/50 font-mono"
                />
              </div>

              <div className="md:col-span-3">
                <select
                  value={dbRole}
                  onChange={(e) => setDbRole(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 bg-gray-950 border border-gray-800 rounded-lg text-gray-300 focus:outline-none focus:border-pink-500/50 font-mono"
                >
                  <option value="">All Roles</option>
                  <option value="student">Student</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="md:col-span-4 flex gap-2 font-sans">
                <button
                  type="submit"
                  disabled={isDbLoading}
                  className="flex-1 bg-pink-600 hover:bg-pink-500 text-white font-mono text-xs font-bold py-2.5 px-4 rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
                >
                  {isDbLoading ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      Querying...
                    </>
                  ) : (
                    <>
                      <Terminal className="h-3.5 w-3.5" />
                      Execute SQL Query
                    </>
                  )}
                </button>
                
                {dbQuery || dbRole ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDbQuery("");
                      setDbRole("");
                      searchDatabase("", 1, "");
                    }}
                    className="p-2.5 bg-gray-950 hover:bg-gray-900 text-gray-400 border border-gray-800 rounded-lg transition-all cursor-pointer"
                    title="Clear filter query"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            </form>

            {/* Results Table */}
            <div className="overflow-x-auto border border-gray-900 rounded-xl bg-gray-950/20">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-900 bg-gray-950/60 text-gray-400 font-mono">
                    <th className="p-3">Index ID</th>
                    <th className="p-3">Username</th>
                    <th className="p-3">Role Status</th>
                    <th className="p-3">Cadet Parameters</th>
                    <th className="p-3">Creation Date</th>
                    <th className="p-3">Source Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-900/60 font-mono text-gray-300">
                  {dbResults.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-gray-500 italic">
                        No rows matching the selected indices. Execute a broad search index above.
                      </td>
                    </tr>
                  ) : (
                    dbResults.map((row) => (
                      <tr key={row.id} className="hover:bg-gray-900/10 transition-colors">
                        <td className="p-3 text-pink-500 text-[11px]">
                          {row.id}
                        </td>
                        <td className="p-3 font-semibold text-gray-200">
                          @{row.username}
                        </td>
                        <td className="p-3">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            row.role === "admin" 
                              ? "bg-red-950/40 text-red-400 border border-red-900/30" 
                              : "bg-cyan-950/40 text-cyan-400 border border-cyan-900/30"
                          }`}>
                            {row.role}
                          </span>
                        </td>
                        <td className="p-3 text-gray-400 text-[11px]">
                          {row.role === "student" ? `LVL ${row.level || 1} • ${row.exp || 0} XP` : "N/A (Root Access)"}
                        </td>
                        <td className="p-3 text-gray-500 text-[11px]">
                          {new Date(row.createdAt).toISOString()}
                        </td>
                        <td className="p-3">
                          <span className="inline-block px-1.5 py-0.5 rounded text-[9px] bg-purple-950/20 text-purple-400 border border-purple-900/30 font-bold">
                            Persistent Base DB
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {dbResults.length > 0 && (
              <div className="flex items-center justify-between mt-4 bg-gray-950/20 p-3 rounded-xl border border-gray-900 font-mono text-xs text-gray-400">
                <div className="flex items-center gap-1.5">
                  Showing rows <span className="text-white font-bold">{((dbPage - 1) * 15) + 1}</span> - <span className="text-white font-bold">{Math.min(dbPage * 15, dbTotalResults)}</span> of <span className="text-white font-bold">{dbTotalResults.toLocaleString()}</span> entries
                </div>

                <div className="flex gap-2">
                  <button
                    disabled={dbPage === 1 || isDbLoading}
                    onClick={() => handlePageChange(dbPage - 1)}
                    className="px-3 py-1 bg-gray-950 hover:bg-gray-900 border border-gray-800 rounded text-gray-300 disabled:opacity-30 transition-all cursor-pointer font-bold font-mono"
                  >
                    PREV INDEX
                  </button>
                  <button
                    disabled={dbPage * 15 >= dbTotalResults || isDbLoading}
                    onClick={() => handlePageChange(dbPage + 1)}
                    className="px-3 py-1 bg-gray-950 hover:bg-gray-900 border border-gray-800 rounded text-gray-300 disabled:opacity-30 transition-all cursor-pointer font-bold font-mono"
                  >
                    NEXT INDEX
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>
      )}

      {/* 360 Student Progress Dashboard Overlay */}
      {viewingStudentProgress && (
        <div id="student-progress-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
          <div id="student-progress-card" className="relative w-full max-w-2xl rounded-2xl border border-cyan-500/30 bg-cyber-card p-6 sm:p-8 shadow-2xl shadow-cyan-500/10 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setViewingStudentProgress(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Header / Credentials block */}
            <div className="flex items-center gap-3 mb-6">
              <div className="h-12 w-12 rounded-full bg-cyan-950/40 border border-cyan-800/60 flex items-center justify-center text-cyan-400 text-lg font-bold font-mono">
                {viewingStudentProgress.username.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-lg font-bold text-white">@{viewingStudentProgress.username}</h3>
                  <span className="text-[10px] bg-cyan-950/50 text-cyan-400 border border-cyan-900/40 px-2 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider">
                    {viewingStudentProgress.role}
                  </span>
                </div>
                <p className="text-xs text-gray-400">Cadet Account Mapped: <span className="font-mono">{new Date(viewingStudentProgress.createdAt).toLocaleDateString()}</span></p>
              </div>
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-gray-950/50 border border-gray-900 rounded-xl p-3.5 text-center">
                <span className="block font-mono text-[10px] text-gray-500 uppercase tracking-widest font-bold">Standing Tier</span>
                <span className="block font-display text-xl font-black text-cyan-400 mt-1">Level {viewingStudentProgress.level}</span>
              </div>
              <div className="bg-gray-950/50 border border-gray-900 rounded-xl p-3.5 text-center">
                <span className="block font-mono text-[10px] text-gray-500 uppercase tracking-widest font-bold">Acquired EXP</span>
                <span className="block font-display text-xl font-black text-cyan-400 mt-1">{viewingStudentProgress.exp} XP</span>
              </div>
              <div className="bg-gray-950/50 border border-gray-900 rounded-xl p-3.5 text-center">
                <span className="block font-mono text-[10px] text-gray-500 uppercase tracking-widest font-bold">Completed Missions</span>
                <span className="block font-display text-xl font-black text-cyan-400 mt-1">
                  {viewingStudentProgress.completedLessons?.length || 0} / {lessons.length}
                </span>
              </div>
            </div>

            {/* Progress Gauge */}
            <div className="bg-gray-950/40 border border-gray-900 rounded-xl p-4 mb-6">
              <div className="flex justify-between items-center text-xs font-mono mb-2">
                <span className="text-gray-400">Curriculum Completion Ratio</span>
                <span className="text-white font-bold">
                  {Math.round(((viewingStudentProgress.completedLessons?.length || 0) / (lessons.length || 1)) * 100)}%
                </span>
              </div>
              <div className="h-2 w-full bg-gray-900 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-cyan-500 transition-all duration-500" 
                  style={{ width: `${Math.round(((viewingStudentProgress.completedLessons?.length || 0) / (lessons.length || 1)) * 100)}%` }}
                />
              </div>
            </div>

            {/* Sub-panels: Complete vs Incomplete Lessons */}
            <div className="space-y-4">
              <h4 className="font-mono text-xs text-gray-300 font-bold flex items-center gap-2 uppercase tracking-wider">
                <BookOpenCheck className="h-4 w-4 text-cyan-400" />
                Lesson Modules Breakdown
              </h4>

              <div className="border border-gray-900 rounded-xl overflow-hidden divide-y divide-gray-950">
                {lessons.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 text-xs italic">
                    No curriculum lessons created in orbit yet.
                  </div>
                ) : (
                  lessons.map((lesson) => {
                    const isCompleted = viewingStudentProgress.completedLessons?.includes(lesson.id);
                    return (
                      <div key={lesson.id} className="p-3 bg-gray-950/20 flex items-center justify-between text-xs hover:bg-gray-950/40 transition-colors">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white">{lesson.title}</span>
                            <span className="text-[9px] text-gray-500 font-mono">({lesson.module})</span>
                          </div>
                          <p className="text-[10px] text-gray-500">Worth {lesson.points} EXP</p>
                        </div>

                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[9px] font-bold uppercase tracking-wider ${
                          isCompleted 
                            ? "bg-green-950/40 text-green-400 border border-green-900/40" 
                            : "bg-gray-900 text-gray-500 border border-gray-800"
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${isCompleted ? 'bg-green-400' : 'bg-gray-600'}`} />
                          {isCompleted ? "COMPLETED" : "PENDING"}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Actions Footer */}
            <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-900 mt-6">
              <button
                onClick={() => {
                  setSelectedChatUserId(viewingStudentProgress.id);
                  setViewingStudentProgress(null);
                  setActiveTab("chat");
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Open Direct Chat Session</span>
              </button>
              <button
                onClick={() => setViewingStudentProgress(null)}
                className="px-4 py-2 rounded-lg border border-gray-800 hover:border-gray-700 text-xs font-mono font-bold text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                Close Profile
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Ticket resolution Modal */}
      {selectedTicket && (
        <div id="ticket-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
          <div id="ticket-modal" className="relative w-full max-w-lg rounded-2xl border border-pink-500/25 bg-cyber-card p-6 shadow-2xl shadow-pink-500/10">
            <button
              onClick={() => setSelectedTicket(null)}
              className="absolute top-4 right-4 p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-pink-400 font-mono text-[10px] uppercase tracking-wider font-bold mb-2">
              <Terminal className="h-4 w-4 animate-pulse" />
              <span>Assistance Ticket Resolution Desk</span>
            </div>

            <h3 className="font-display text-base font-bold text-white mb-1">
              {selectedTicket.title}
            </h3>
            
            <div className="flex items-center gap-2 flex-wrap text-[10px] font-mono text-gray-400 mb-4 bg-gray-950/30 p-2 rounded border border-gray-900">
              <span>Cadet: <strong className="text-cyan-400">@{selectedTicket.username}</strong></span>
              <span className="text-gray-700">•</span>
              <span>Category: <strong className="text-purple-400">{selectedTicket.category}</strong></span>
              <span className="text-gray-700">•</span>
              <span>Filed: {new Date(selectedTicket.createdAt).toLocaleTimeString()}</span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">Cadet Statement / Issue Details</label>
                <div className="p-3 bg-gray-950 border border-gray-900 rounded-lg text-xs text-gray-300 whitespace-pre-wrap max-h-[120px] overflow-y-auto leading-relaxed font-sans">
                  {selectedTicket.description}
                </div>
              </div>

              <form onSubmit={handleResolveTicket} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">Set Resolution Status</label>
                    <select
                      value={ticketStatusInput}
                      onChange={(e) => setTicketStatusInput(e.target.value as any)}
                      className="w-full text-xs bg-gray-950 border border-gray-800 rounded-lg p-2 text-gray-200 focus:outline-none focus:border-pink-500/45 font-semibold"
                    >
                      <option value="Open">🔴 Open / Unaddressed</option>
                      <option value="In Progress">🟡 In Progress / Investigating</option>
                      <option value="Resolved">🟢 Resolved / Addressed</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">Resolution Response Notes (Seen by student)</label>
                  <textarea
                    required
                    value={adminNotesInput}
                    onChange={(e) => setAdminNotesInput(e.target.value)}
                    rows={3}
                    placeholder="Type diagnostic recommendations or resolutions here..."
                    className="w-full text-xs bg-gray-950 border border-gray-800 rounded-lg p-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-pink-500/45 resize-none leading-relaxed"
                  />
                </div>

                <div className="flex gap-3 justify-end pt-2 border-t border-gray-900">
                  <button
                    type="button"
                    onClick={() => setSelectedTicket(null)}
                    className="px-4 py-2 rounded-lg border border-gray-800 hover:border-gray-700 text-xs font-mono font-bold text-gray-400 hover:text-white transition-colors"
                  >
                    Close Console
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-mono font-bold uppercase tracking-wider transition-colors shadow shadow-pink-500/10 flex items-center gap-1.5"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Apply Parameters
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
