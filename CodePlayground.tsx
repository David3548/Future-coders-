import { useState, useEffect, useRef } from "react";
import { Play, RotateCcw, HelpCircle, Terminal, CheckCircle, Brain, RefreshCw } from "lucide-react";
import { Lesson } from "../types";

interface CodePlaygroundProps {
  lesson?: Lesson;
  initialCode?: string;
  language?: string;
  onLessonCompleted?: () => void;
}

export default function CodePlayground({
  lesson,
  initialCode = "",
  language = "html",
  onLessonCompleted,
}: CodePlaygroundProps) {
  const currentLanguage = lesson?.codeLanguage || language;
  const templateCode = lesson?.codeTemplate || initialCode || `<!-- Write HTML/CSS sandbox code here -->\n<h1>Hello Space!</h1>\n<p>Ignite thrusters.</p>`;

  const [code, setCode] = useState(templateCode);
  const [consoleOutputs, setConsoleOutputs] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"preview" | "console">("preview");
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [evaluationSuccess, setEvaluationSuccess] = useState<boolean | null>(null);

  // Synchronize state when lesson switches
  useEffect(() => {
    setCode(templateCode);
    setConsoleOutputs([]);
    setAiFeedback(null);
    setEvaluationSuccess(null);
    setActiveTab(currentLanguage === "javascript" ? "console" : "preview");
  }, [lesson, templateCode, currentLanguage]);

  // Safe runner for executing code
  const runCode = () => {
    setConsoleOutputs([]);
    setAiFeedback(null);
    setEvaluationSuccess(null);

    if (currentLanguage === "javascript") {
      try {
        // Build a mock sandbox console to capture output securely
        const outputs: string[] = [];
        const customConsole = {
          log: (...args: any[]) => {
            outputs.push(args.map(arg => 
              typeof arg === "object" ? JSON.stringify(arg) : String(arg)
            ).join(" "));
          },
          error: (...args: any[]) => {
            outputs.push(`❌ ERROR: ${args.join(" ")}`);
          },
          warn: (...args: any[]) => {
            outputs.push(`⚠️ WARNING: ${args.join(" ")}`);
          }
        };

        // Standard execution block
        const runFn = new Function("console", code);
        runFn(customConsole);

        if (outputs.length === 0) {
          outputs.push("System executed successfully with void return stream.");
        }
        setConsoleOutputs(outputs);
        setEvaluationSuccess(true);
      } catch (err: any) {
        setConsoleOutputs([`❌ COMPILER ERROR: ${err.message}`]);
        setEvaluationSuccess(false);
      }
    } else {
      // For HTML/CSS, reload the iframe preview
      setEvaluationSuccess(true);
    }
  };

  // Ask Ada-9 (Gemini) to review code
  const handleAskAiReview = async () => {
    setIsAiLoading(true);
    setAiFeedback(null);
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `You are Ada-9, a futuristic code tutor. Review the following ${currentLanguage} code written by a student in a lesson titled "${lesson?.title || "Custom Sandbox"}". 
Provide highly encouraging, supportive, and extremely simple guidance. Point out what's working well and any mistakes they might have made. Keep it friendly and concise!

STUDENT'S CODE:
\`\`\`${currentLanguage}
${code}
\`\`\`
`,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setAiFeedback(data.text);
      } else {
        setAiFeedback("System static encountered. AI Tutor telemetry is offline.");
      }
    } catch (err) {
      setAiFeedback("Unable to establish standard uplink with AI core.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Lesson quiz or simulation submission
  const handleCompleteSubmission = () => {
    if (onLessonCompleted) {
      onLessonCompleted();
    }
  };

  // Generate dynamic srcDoc for sandboxed iframe
  const getIFrameSrcDoc = () => {
    if (currentLanguage === "css") {
      return `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { 
                background-color: #080c14; 
                color: #f3f4f6; 
                font-family: sans-serif; 
                padding: 20px; 
              }
              ${code}
            </style>
          </head>
          <body>
            <h1>Preview Area</h1>
            <p>Your CSS code styles this viewport live!</p>
            <button>Test Interactive Button</button>
          </body>
        </html>
      `;
    }

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { 
              background-color: #080c14; 
              color: #f3f4f6; 
              font-family: sans-serif; 
              padding: 20px; 
            }
          </style>
        </head>
        <body>
          ${code}
        </body>
      </html>
    `;
  };

  return (
    <div id="code-playground-container" className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
      
      {/* LEFT PANEL: Live Code Editor */}
      <div className="flex flex-col rounded-xl border border-gray-800 bg-cyber-card overflow-hidden">
        {/* Editor Titlebar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-gray-950/40">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-cyan-400 animate-pulse" />
            <span className="font-display text-xs font-bold tracking-wider text-gray-200 uppercase">
              Engine Room Core ({currentLanguage})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="btn-reset-code"
              onClick={() => setCode(templateCode)}
              title="Reset sandbox template code"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-gray-900 border border-gray-800 hover:border-gray-700 text-gray-400 hover:text-white text-xs font-mono transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
            <button
              id="btn-run-code"
              onClick={runCode}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-white text-xs font-bold font-display shadow-md shadow-cyan-500/10 transition-colors"
            >
              <Play className="h-3 w-3 fill-current" />
              Ignite Engines (Run)
            </button>
          </div>
        </div>

        {/* Editor Writing Slate */}
        <div className="relative flex-1 min-h-[320px] flex">
          {/* Mock Line Numbers */}
          <div className="w-12 border-r border-gray-800/80 bg-gray-950/20 py-4 font-mono text-[11px] text-gray-600 text-right pr-3 select-none">
            {Array.from({ length: Math.max(code.split("\n").length, 12) }).map((_, i) => (
              <div key={i} className="leading-6">{i + 1}</div>
            ))}
          </div>
          
          <textarea
            id="editor-textarea"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 w-full p-4 font-mono text-sm bg-transparent text-gray-100 outline-none resize-none leading-6 caret-cyan-400"
            placeholder={`// Power up some futuristic variables or tags here...`}
            spellCheck="false"
          />
        </div>
      </div>

      {/* RIGHT PANEL: Outputs & AI Coach Review */}
      <div className="flex flex-col gap-6">
        
        {/* Results View Card */}
        <div className="flex flex-col rounded-xl border border-gray-800 bg-cyber-card overflow-hidden h-[300px]">
          {/* Tab Selector bar */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-gray-800 bg-gray-950/40">
            <div className="flex gap-2">
              {currentLanguage !== "javascript" && (
                <button
                  id="tab-btn-preview"
                  onClick={() => setActiveTab("preview")}
                  className={`px-3 py-1 rounded text-xs font-bold font-display transition-colors ${
                    activeTab === "preview" ? "bg-cyan-950/50 border border-cyan-800 text-cyan-400" : "text-gray-400 hover:text-gray-200"
                  }`}
                >
                  Hologram (Preview)
                </button>
              )}
              <button
                id="tab-btn-console"
                onClick={() => setActiveTab("console")}
                className={`px-3 py-1 rounded text-xs font-bold font-display transition-colors ${
                  activeTab === "console" ? "bg-cyan-950/50 border border-cyan-800 text-cyan-400" : "text-gray-400 hover:text-gray-200"
                }`}
              >
                Telemetry Console
              </button>
            </div>
            
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping mr-1" />
              <span className="font-mono text-[10px] text-cyan-400 uppercase tracking-widest">Live Output</span>
            </div>
          </div>

          {/* Render Area */}
          <div className="flex-1 bg-gray-950 p-1 relative">
            {activeTab === "preview" && currentLanguage !== "javascript" ? (
              <iframe
                id="preview-frame"
                title="Sandbox Preview Frame"
                srcDoc={getIFrameSrcDoc()}
                sandbox="allow-scripts"
                className="w-full h-full border-none rounded bg-[#080c14]"
              />
            ) : (
              <div id="console-output" className="w-full h-full p-4 font-mono text-xs text-green-400 overflow-y-auto space-y-2 select-text selection:bg-green-900">
                {consoleOutputs.length > 0 ? (
                  consoleOutputs.map((line, i) => (
                    <div key={i} className="border-b border-gray-900 pb-1 last:border-0">
                      <span className="text-gray-500 mr-2">&gt;&gt;</span>
                      {line}
                    </div>
                  ))
                ) : (
                  <div className="text-gray-600 italic">Console is quiet. Ignite engines to stream output.</div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* AI Guide Advice Panel */}
        <div className="flex flex-col rounded-xl border border-gray-800 bg-cyber-card p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-pink-500 animate-pulse" />
              <h3 className="font-display text-sm font-bold text-gray-200">
                Ada-9 Cyber-Reviewer
              </h3>
            </div>
            <button
              id="btn-ai-review"
              onClick={handleAskAiReview}
              disabled={isAiLoading}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-pink-500/30 bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 text-xs font-bold transition-all disabled:opacity-50"
            >
              {isAiLoading ? (
                <>
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  Analyzing Hull...
                </>
              ) : (
                <>
                  <Brain className="h-3.5 w-3.5" />
                  Ask AI Tutor to Review Code
                </>
              )}
            </button>
          </div>

          {aiFeedback ? (
            <div id="ai-review-text" className="bg-gray-950/60 border border-gray-800/80 rounded-lg p-4 font-sans text-sm text-gray-300 leading-relaxed max-h-[160px] overflow-y-auto">
              {aiFeedback}
            </div>
          ) : (
            <p className="text-xs text-gray-400 leading-relaxed">
              Stuck? Send your live engine blueprints to Ada-9. She will evaluate your code, explain errors, and provide guidance in simple, encouraging terms.
            </p>
          )}

          {/* Completion buttons (only visible if lesson contextualized) */}
          {lesson && (
            <div className="flex items-center justify-end mt-4 pt-4 border-t border-gray-800/60">
              <button
                id="btn-claim-points"
                onClick={handleCompleteSubmission}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-400 hover:to-pink-500 text-white text-sm font-bold font-display shadow-lg shadow-pink-500/20 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <CheckCircle className="h-4 w-4" />
                Solve Quiz & Finalize Mission
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
