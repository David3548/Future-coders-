import { useState, useRef, useEffect, FormEvent } from "react";
import { MessageSquare, Send, Bot, X, Sparkles, RefreshCw, AlertCircle, Check, LifeBuoy, Terminal, ChevronLeft, Users, Shield } from "lucide-react";
import { ChatMessage, User } from "../types";

interface ChatbotProps {
  currentUser: User | null;
}

export default function Chatbot({ currentUser }: ChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"ai" | "support" | "direct">("ai");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "ai",
      text: "Greetings, Cadet! 🚀 I am Ada-9, your primary AI coding companion. Ask me any programming question in simple terms, and I'll help you debug or explain variables using futuristic logic!",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Direct Message thread states
  const [chatUsers, setChatUsers] = useState<any[]>([]);
  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(null);
  const [selectedPartnerName, setSelectedPartnerName] = useState<string>("");
  const [directMessages, setDirectMessages] = useState<any[]>([]);
  const [directInput, setDirectInput] = useState("");
  const [isSendingDirect, setIsSendingDirect] = useState(false);
  const directEndRef = useRef<HTMLDivElement>(null);

  // Support ticket form states
  const [ticketCategory, setTicketCategory] = useState("Lesson Question");
  const [ticketTitle, setTicketTitle] = useState("");
  const [ticketDesc, setTicketDesc] = useState("");
  const [ticketStatus, setTicketStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [ticketError, setTicketError] = useState("");

  // Auto-scroll on new messages
  useEffect(() => {
    if (activeTab === "ai") {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, activeTab]);

  // Auto-scroll on direct messages
  useEffect(() => {
    if (activeTab === "direct") {
      directEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [directMessages, isOpen, activeTab]);

  // Fetch available chat partners
  useEffect(() => {
    if (!isOpen || activeTab !== "direct" || !currentUser) return;

    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("nova_token");
        if (!token) return;
        const res = await fetch("/api/chat/users", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setChatUsers(data);
        }
      } catch (err) {
        console.error("Failed to load chat users:", err);
      }
    };

    fetchUsers();
    const interval = setInterval(fetchUsers, 5000);

    return () => clearInterval(interval);
  }, [isOpen, activeTab, currentUser]);

  // Poll direct message history from core server for selected partner
  useEffect(() => {
    if (!isOpen || activeTab !== "direct" || !currentUser || !selectedPartnerId) return;

    const fetchDirectHistory = async () => {
      try {
        const token = localStorage.getItem("nova_token");
        if (!token) return;
        const res = await fetch(`/api/chat/history/${selectedPartnerId}`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setDirectMessages(data);
        }
      } catch (err) {
        console.error("Failed to load direct message thread:", err);
      }
    };

    fetchDirectHistory();
    const interval = setInterval(fetchDirectHistory, 3000); // Poll every 3s (1/3 Hz)

    return () => clearInterval(interval);
  }, [isOpen, activeTab, currentUser, selectedPartnerId]);

  const handleSendDirect = async (e: FormEvent) => {
    e.preventDefault();
    if (!directInput.trim() || isSendingDirect || !currentUser || !selectedPartnerId) return;

    const textToSend = directInput.trim();
    setDirectInput("");
    setIsSendingDirect(true);

    try {
      const token = localStorage.getItem("nova_token");
      const res = await fetch("/api/chat/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          receiverId: selectedPartnerId,
          text: textToSend
        })
      });

      if (res.ok) {
        const newMsg = await res.json();
        setDirectMessages((prev) => [...prev, newMsg]);
        setTimeout(() => {
          directEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 50);
      } else {
        const data = await res.json();
        throw new Error(data.error || "Failed to send message.");
      }
    } catch (err: any) {
      console.error("Direct send error:", err);
    } finally {
      setIsSendingDirect(false);
    }
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: "msg-" + Math.random().toString(36).substr(2, 9),
      sender: "user",
      text: inputText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: userMessage.text,
          username: currentUser?.username || "Cadet",
        }),
      });

      const data = await response.json();
      if (response.ok) {
        const aiMessage: ChatMessage = {
          id: "msg-" + Math.random().toString(36).substr(2, 9),
          sender: "ai",
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setMessages((prev) => [...prev, aiMessage]);
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      const errorMessage: ChatMessage = {
        id: "msg-err-" + Math.random().toString(36).substr(2, 9),
        sender: "ai",
        text: "🚨 Communication blackout encountered. Unable to establish safe uplink to AI Mind Core. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitTicket = async (e: FormEvent) => {
    e.preventDefault();
    if (!ticketTitle.trim() || !ticketDesc.trim()) return;

    setTicketStatus("sending");
    setTicketError("");

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: ticketTitle.trim(),
          category: ticketCategory,
          description: ticketDesc.trim(),
          username: currentUser?.username || "Anonymous Cadet",
          userId: currentUser?.id || "anonymous",
        }),
      });

      if (response.ok) {
        setTicketStatus("success");
        setTicketTitle("");
        setTicketDesc("");
      } else {
        const data = await response.json();
        throw new Error(data.error || "Failed to submit ticket.");
      }
    } catch (err: any) {
      setTicketStatus("error");
      setTicketError(err.message || "Uplink timed out.");
    }
  };

  return (
    <div id="chatbot-mainframe" className="fixed bottom-6 right-6 z-50">
      {/* Floating Sparkle Action Button */}
      {!isOpen && (
        <button
          id="btn-chatbot-toggle-open"
          onClick={() => setIsOpen(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-500 to-pink-500 text-white shadow-xl hover:scale-105 active:scale-95 transition-all animate-bounce"
          title="Open AI & Support Uplink"
        >
          <MessageSquare className="h-6 w-6" />
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-pink-500 text-[8px] font-bold text-white items-center justify-center">AI</span>
          </span>
        </button>
      )}

      {/* Futuristic Drawer */}
      {isOpen && (
        <div 
          id="chatbot-drawer" 
          className="flex flex-col h-[500px] w-[340px] sm:w-[380px] rounded-2xl border border-cyan-500/30 bg-cyber-card shadow-2xl shadow-cyan-500/10 overflow-hidden animate-fade-in"
        >
          {/* Header Area */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-gray-950/60">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-800">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-xs font-bold text-white tracking-wide">
                  Mainframe Uplink Console
                </h3>
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                  <span className="text-[9px] font-mono text-gray-400 uppercase tracking-wider">Systems Nominal</span>
                </div>
              </div>
            </div>
            
            <button
              id="btn-chatbot-toggle-close"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-md text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-gray-900 bg-gray-950/35 p-1 gap-1">
            <button
              id="tab-btn-ai-chat"
              onClick={() => setActiveTab("ai")}
              className={`flex-1 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "ai" 
                  ? "bg-cyan-950/50 text-cyan-400 border border-cyan-800/45" 
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <Sparkles className="h-3 w-3" />
              Ada-9 Assistant
            </button>
            <button
              id="tab-btn-direct"
              onClick={() => setActiveTab("direct")}
              className={`flex-1 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "direct" 
                  ? "bg-purple-950/50 text-purple-400 border border-purple-800/45" 
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <MessageSquare className="h-3 w-3" />
              Direct Link
            </button>
            <button
              id="tab-btn-support"
              onClick={() => setActiveTab("support")}
              className={`flex-1 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "support" 
                  ? "bg-pink-950/50 text-pink-400 border border-pink-800/45" 
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <LifeBuoy className="h-3 w-3" />
              Support Portal
            </button>
          </div>

          {/* TAB CONTENT 1: AI Chat companion */}
          {activeTab === "ai" && (
            <>
              {/* Messages Slate Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-950/20">
                {messages.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={`flex gap-2.5 max-w-[85%] ${msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                  >
                    {/* Avatar Icon */}
                    {msg.sender === "ai" && (
                      <div className="flex h-7 w-7 items-center justify-center rounded bg-pink-950/30 text-pink-400 border border-pink-900/30 shrink-0">
                        <Sparkles className="h-3.5 w-3.5" />
                      </div>
                    )}

                    {/* Text Dialogue Bubble */}
                    <div className="flex flex-col">
                      <div className={`p-3 rounded-xl text-xs leading-relaxed font-sans ${
                        msg.sender === "user" 
                          ? "bg-cyan-600 text-white rounded-tr-none" 
                          : "bg-gray-900 text-gray-200 border border-gray-800 rounded-tl-none"
                      }`}>
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      </div>
                      <span className="font-mono text-[8px] text-gray-500 mt-1 self-end">
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                ))}
                
                {/* Loading Indicator */}
                {isLoading && (
                  <div className="flex gap-2 mr-auto max-w-[85%]">
                    <div className="flex h-7 w-7 items-center justify-center rounded bg-pink-950/30 text-pink-400 border border-pink-900/30 shrink-0">
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    </div>
                    <div className="bg-gray-900 text-gray-400 border border-gray-800 p-3 rounded-xl rounded-tl-none text-xs flex items-center gap-1.5 italic">
                      <span>Ada-9 is calculating logic stream...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Form Action Input Area */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-800 bg-gray-950/40 flex gap-2">
                <input
                  id="chatbot-input-field"
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask Ada-9 to explain variables or html..."
                  className="flex-1 rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-xs text-white outline-none focus:border-cyan-500/60"
                />
                <button
                  id="chatbot-submit-btn"
                  type="submit"
                  disabled={isLoading || !inputText.trim()}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-600 text-white hover:bg-cyan-500 shadow shadow-cyan-500/25 transition-colors disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </>
          )}

          {/* TAB CONTENT 3: Direct Link with available users */}
          {activeTab === "direct" && (
            <div className="flex-1 overflow-y-auto bg-gray-950/20 flex flex-col h-full min-h-0">
              {!currentUser ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-3">
                  <Terminal className="h-8 w-8 text-purple-400/30 animate-pulse" />
                  <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider font-mono">Encryption Unestablished</h4>
                  <p className="text-[10px] text-gray-500 max-w-[240px]">
                    Please login with your cadet credentials first to establish a secure subspace comm link.
                  </p>
                </div>
              ) : !selectedPartnerId ? (
                /* Select Partner View */
                <div className="flex-1 flex flex-col min-h-0 p-4">
                  <div className="mb-3">
                    <h4 className="text-xs font-bold text-gray-200 flex items-center gap-1.5 font-display">
                      <Users className="h-3.5 w-3.5 text-purple-400" />
                      Cadet Registry Channels
                    </h4>
                    <p className="text-[10px] text-gray-500 mt-0.5">Select a node to launch private encrypted chat</p>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-0">
                    {chatUsers.length === 0 ? (
                      <div className="py-12 text-center text-[10px] text-gray-500 font-mono italic">
                        No other online cadet frequencies detected.
                      </div>
                    ) : (
                      chatUsers.map((user) => (
                        <button
                          key={user.id}
                          onClick={() => {
                            setSelectedPartnerId(user.id);
                            setSelectedPartnerName(user.username);
                            setDirectMessages([]);
                          }}
                          className="w-full text-left p-2.5 rounded-xl border border-gray-900 bg-gray-950/40 hover:bg-purple-950/10 hover:border-purple-500/30 transition-all flex items-center justify-between gap-2.5 cursor-pointer"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <div className="h-7 w-7 rounded-full bg-purple-950/50 text-purple-400 flex items-center justify-center font-bold text-xs shrink-0 border border-purple-900/20">
                              {user.username.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="truncate">
                              <p className="font-semibold text-xs text-gray-200">@{user.username}</p>
                              <p className="text-[9px] text-gray-500 truncate">
                                {user.role === "superadmin" || user.role === "admin" ? "Systems Administrator" : `Level ${user.level || 1} Cadet`}
                              </p>
                            </div>
                          </div>
                          <span className="flex items-center gap-1">
                            {user.role === "superadmin" || user.role === "admin" ? (
                              <span className="text-[8px] px-1.5 py-0.5 bg-cyan-950 text-cyan-400 border border-cyan-800/40 rounded uppercase font-bold font-mono">Admin</span>
                            ) : (
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            )}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                /* Chat Active View */
                <div className="flex flex-col h-full min-h-0 flex-1">
                  {/* Chat Partner Header bar */}
                  <div className="px-4 py-2 border-b border-gray-900 bg-gray-950/35 flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        setSelectedPartnerId(null);
                        setSelectedPartnerName("");
                      }}
                      className="p-1 rounded bg-gray-900 border border-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
                      title="Back to Registry"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <div>
                      <p className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
                        @{selectedPartnerName}
                      </p>
                      <p className="text-[9px] text-gray-500">Private Subspace Encrypted Link</p>
                    </div>
                  </div>

                  {/* Messages list */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
                    {directMessages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500">
                        <MessageSquare className="h-6 w-6 mb-2 opacity-30 text-purple-400" />
                        <p className="font-mono text-[10px]">No transmissions logged.</p>
                        <p className="text-[9px] text-gray-600 mt-1">Send a greeting packet to initiate interactions.</p>
                      </div>
                    ) : (
                      directMessages.map((msg) => {
                        const isMe = msg.senderId === currentUser.id;
                        return (
                          <div 
                            key={msg.id} 
                            className={`flex flex-col max-w-[80%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                          >
                            <div className={`p-2.5 rounded-xl text-[11px] leading-relaxed ${
                              isMe 
                                ? 'bg-purple-650 text-white rounded-br-none' 
                                : 'bg-gray-900 text-gray-200 border border-gray-800 rounded-bl-none'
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
                    <div ref={directEndRef} />
                  </div>

                  {/* Send input */}
                  <form onSubmit={handleSendDirect} className="p-3 border-t border-gray-800 bg-gray-950/40 flex gap-2 shrink-0">
                    <input
                      id="direct-chat-input"
                      type="text"
                      required
                      value={directInput}
                      onChange={(e) => setDirectInput(e.target.value)}
                      placeholder={`Type message to @${selectedPartnerName}...`}
                      className="flex-1 rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-[11px] text-white outline-none focus:border-purple-500/60"
                    />
                    <button
                      id="direct-chat-send-btn"
                      type="submit"
                      disabled={isSendingDirect || !directInput.trim()}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-650 text-white hover:bg-purple-500 shadow shadow-purple-500/25 transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
                    >
                      <Send className="h-3 w-3" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT 2: Submit Support Ticket */}
          {activeTab === "support" && (
            <div className="flex-1 overflow-y-auto p-4 bg-gray-950/20 flex flex-col justify-between">
              {ticketStatus === "success" ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-4 space-y-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-950 border border-green-500 text-green-400">
                    <Check className="h-6 w-6 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-display text-white uppercase tracking-wider">Telemetry Transmitted</h4>
                    <p className="text-[11px] text-gray-400 mt-1 max-w-[280px]">
                      Your assistance ticket has been securely broadcasted to the Flight Control Room. An administrator will review your parameters shortly!
                    </p>
                  </div>
                  <button
                    onClick={() => setTicketStatus("idle")}
                    className="px-4 py-2 rounded-lg bg-gray-900 border border-gray-800 text-[10px] font-mono text-cyan-400 hover:border-cyan-800 transition-colors"
                  >
                    Transmit Another Ticket
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitTicket} className="flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-3">
                    <div className="p-3 bg-pink-950/10 border border-pink-900/20 rounded-xl">
                      <p className="text-[10px] text-gray-300 leading-relaxed font-sans">
                        <AlertCircle className="h-3.5 w-3.5 inline mr-1 text-pink-400 align-text-bottom" />
                        Stuck on a challenge or found a problem? Detail your parameters below and send them directly to the admin command desk!
                      </p>
                    </div>

                    {/* Category Selector */}
                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">Issue Category</label>
                      <select
                        value={ticketCategory}
                        onChange={(e) => setTicketCategory(e.target.value)}
                        className="w-full text-xs bg-gray-950 border border-gray-800 rounded-lg p-2 text-gray-200 focus:outline-none focus:border-pink-500/45"
                      >
                        <option value="Lesson Question">💡 Lesson Question / Concept Help</option>
                        <option value="Code Bug">👾 Code Bug in My Solution</option>
                        <option value="Platform Issue">⚠️ Website or Sandbox Problem</option>
                        <option value="Feedback">⭐ Suggestion / Feedback</option>
                      </select>
                    </div>

                    {/* Title */}
                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">Brief Description</label>
                      <input
                        type="text"
                        required
                        value={ticketTitle}
                        onChange={(e) => setTicketTitle(e.target.value)}
                        placeholder="e.g. Can't figure out HTML warp gate tag"
                        className="w-full text-xs bg-gray-950 border border-gray-800 rounded-lg p-2 text-white placeholder-gray-600 focus:outline-none focus:border-pink-500/45"
                      />
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1">Telemetry Data / Full Details</label>
                      <textarea
                        required
                        value={ticketDesc}
                        onChange={(e) => setTicketDesc(e.target.value)}
                        rows={3}
                        placeholder="Please describe exactly what you are stuck on, or paste error codes..."
                        className="w-full text-xs bg-gray-950 border border-gray-800 rounded-lg p-2 text-white placeholder-gray-600 focus:outline-none focus:border-pink-500/45 resize-none"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    {ticketStatus === "error" && (
                      <p className="text-[10px] text-red-400 font-mono mb-2">
                        🚨 Transmission error: {ticketError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={ticketStatus === "sending" || !ticketTitle.trim() || !ticketDesc.trim()}
                      className="w-full py-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-colors shadow shadow-pink-500/20 disabled:opacity-50 flex items-center justify-center gap-1.5"
                    >
                      {ticketStatus === "sending" ? (
                        <>
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          Transmitting Signals...
                        </>
                      ) : (
                        <>
                          <Terminal className="h-3.5 w-3.5" />
                          File Support Ticket
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
