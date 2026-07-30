import React, { useState } from "react";
import { 
  X, 
  ArrowRight, 
  ArrowLeft, 
  Terminal, 
  BookOpen, 
  Code, 
  Sparkles, 
  MessageSquare, 
  LayoutDashboard,
  CheckCircle2
} from "lucide-react";

interface OnboardingTourProps {
  onClose: () => void;
}

interface TourStep {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  description: string;
  tip: string;
  featureColor: string;
}

export default function OnboardingTour({ onClose }: OnboardingTourProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const steps: TourStep[] = [
    {
      title: "Welcome to Future Coders!",
      subtitle: "Uplink Established Successfully",
      icon: <Terminal className="h-10 w-10 text-cyan-400" />,
      description: "Hello Cadet! Welcome to your cutting-edge programming subspace academy powered by Gizzy Tech. We have configured your command deck. Let's execute a brief pre-flight system check together to inspect your primary tools.",
      tip: "You can relaunch this onboarding tour anytime from your Command Dashboard.",
      featureColor: "cyan"
    },
    {
      title: "Missions Catalog",
      subtitle: "Core Curriculum Matrix",
      icon: <BookOpen className="h-10 w-10 text-cyan-400" />,
      description: "This is your starting point. Explore the curriculum directory and select interactive HTML, CSS, and JS missions. Each mission is equipped with structured briefings, video streams, holographic reference visuals, and test checkpoints.",
      tip: "Complete checkpoint tasks and submit solutions to instantly claim EXP and level up!",
      featureColor: "cyan"
    },
    {
      title: "Interactive Sandbox",
      subtitle: "Live-Compiler Coding Deck",
      icon: <Code className="h-10 w-10 text-pink-500" />,
      description: "This is where you build. Open any mission or use the Sandbox Playground to write real HTML, CSS, and JS. The screen features a live-rendering workspace preview so you can see your structural and stylistic changes immediately.",
      tip: "Use the 'Run Evaluation' engine button to test your draft code against mission constraints.",
      featureColor: "pink"
    },
    {
      title: "AI Companion Ada-9",
      subtitle: "On-Demand Intelligence Tutor",
      icon: <Sparkles className="h-10 w-10 text-purple-400" />,
      description: "Stuck on a tricky selector or function? Ada-9 is your custom-trained AI tutor. Accessible 24/7 inside the slide-out chatbot panel. Ask her to explain code snippets, generate mini-examples, or debug compile errors.",
      tip: "Click the hovering chatbot bubble on the bottom right of the screen to wake up Ada-9.",
      featureColor: "purple"
    },
    {
      title: "Direct Admin Link",
      subtitle: "Direct Subspace Chat with David",
      icon: <MessageSquare className="h-10 w-10 text-pink-400" />,
      description: "For high-priority questions, switch to the 'Direct Link' tab inside the chatbot panel. This establishes an encrypted transmission path directly with our Super Admin, David. You can discuss assignments, receive code feedback, or receive advice.",
      tip: "Admins can view and respond directly, helping you overcome coding blocks.",
      featureColor: "pink"
    },
    {
      title: "Command Progress Dashboard",
      subtitle: "Student 360 Performance Analyzer",
      icon: <LayoutDashboard className="h-10 w-10 text-yellow-500" />,
      description: "Your brand-new Command Dashboard tracks everything! Monitor your completed missions ratio, active level rankings, total EXP bounty, and active help transmissions in real-time.",
      tip: "Click 'My Dashboard' in the header to view your profile anytime.",
      featureColor: "yellow"
    }
  ];

  const step = steps[currentStep];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      
      {/* Outer Card container */}
      <div className="relative w-full max-w-2xl rounded-3xl border border-gray-850 bg-cyber-card p-6 sm:p-8 shadow-2xl overflow-hidden">
        
        {/* Neon Glow backdrop effect representing the color of the current tool */}
        <div className={`absolute -top-12 -right-12 w-48 h-48 rounded-full blur-[100px] opacity-15 pointer-events-none transition-all duration-500 ${
          step.featureColor === 'cyan' ? 'bg-cyan-500' :
          step.featureColor === 'pink' ? 'bg-pink-500' :
          step.featureColor === 'purple' ? 'bg-purple-500' : 'bg-yellow-500'
        }`} />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 h-8 w-8 flex items-center justify-center rounded-full border border-gray-900 bg-gray-950/40 text-gray-400 hover:text-white hover:border-gray-800 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header telemetry info */}
        <div className="flex items-center gap-2 mb-6">
          <span className="font-mono text-[9px] uppercase tracking-widest bg-gray-900 px-2.5 py-1 rounded text-cyan-400 font-bold border border-gray-850">
            Astro-Guide System
          </span>
          <span className="text-[10px] text-gray-500 font-mono">
            System Check {currentStep + 1} of {steps.length}
          </span>
        </div>

        {/* Main Body */}
        <div className="space-y-6 relative z-10 min-h-[220px]">
          <div className="flex items-start gap-5">
            <div className={`p-4 rounded-2xl bg-gray-950/60 border ${
              step.featureColor === 'cyan' ? 'border-cyan-500/20 shadow-cyan-500/5' :
              step.featureColor === 'pink' ? 'border-pink-500/20 shadow-pink-500/5' :
              step.featureColor === 'purple' ? 'border-purple-500/20 shadow-purple-500/5' : 'border-yellow-500/20 shadow-yellow-500/5'
            } flex items-center justify-center shadow-lg shrink-0`}>
              {step.icon}
            </div>

            <div className="space-y-1">
              <h3 className="font-display text-xl font-extrabold text-white">{step.title}</h3>
              <p className={`font-mono text-xs uppercase tracking-wider ${
                step.featureColor === 'cyan' ? 'text-cyan-400' :
                step.featureColor === 'pink' ? 'text-pink-400' :
                step.featureColor === 'purple' ? 'text-purple-400' : 'text-yellow-400'
              } font-bold`}>{step.subtitle}</p>
            </div>
          </div>

          <p className="text-gray-300 text-xs sm:text-sm leading-relaxed">
            {step.description}
          </p>

          {/* Quick Tip Box */}
          <div className="p-4 rounded-xl border border-gray-900 bg-gray-950/40 flex items-start gap-2.5">
            <CheckCircle2 className={`h-4 w-4 mt-0.5 shrink-0 ${
              step.featureColor === 'cyan' ? 'text-cyan-400' :
              step.featureColor === 'pink' ? 'text-pink-400' :
              step.featureColor === 'purple' ? 'text-purple-400' : 'text-yellow-400'
            }`} />
            <div className="text-[11px] leading-relaxed text-gray-400">
              <strong className="text-white block font-sans mb-0.5">Cadet Tip:</strong>
              {step.tip}
            </div>
          </div>
        </div>

        {/* Navigation Actions Footer */}
        <div className="mt-8 pt-5 border-t border-gray-900 flex items-center justify-between relative z-10">
          
          {/* Progress Indicators dots */}
          <div className="flex items-center gap-1.5">
            {steps.map((_, idx) => (
              <span 
                key={idx} 
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentStep 
                    ? `w-5 ${
                        step.featureColor === 'cyan' ? 'bg-cyan-400' :
                        step.featureColor === 'pink' ? 'bg-pink-400' :
                        step.featureColor === 'purple' ? 'bg-purple-400' : 'bg-yellow-400'
                      }` 
                    : "w-1.5 bg-gray-800"
                }`}
              />
            ))}
          </div>

          {/* Button array */}
          <div className="flex items-center gap-2">
            {currentStep > 0 && (
              <button
                onClick={handlePrev}
                className="flex items-center gap-1 px-4 py-2 rounded-xl border border-gray-850 text-gray-400 hover:text-white text-xs font-bold transition-all cursor-pointer font-mono uppercase"
              >
                <ArrowLeft className="h-3 w-3" /> Back
              </button>
            )}

            <button
              onClick={handleNext}
              className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold font-mono uppercase transition-all shadow-md cursor-pointer ${
                step.featureColor === 'cyan' ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-600/10' :
                step.featureColor === 'pink' ? 'bg-pink-600 hover:bg-pink-500 text-white shadow-pink-600/10' :
                step.featureColor === 'purple' ? 'bg-purple-650 hover:bg-purple-500 text-white shadow-purple-600/10' :
                'bg-yellow-600 hover:bg-yellow-500 text-white shadow-yellow-600/10'
              }`}
            >
              {currentStep === steps.length - 1 ? "Finish Checkup & Explore!" : "Next Tool"}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
