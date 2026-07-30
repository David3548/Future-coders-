import React, { useState, useEffect } from "react";
import { GraduationCap, Terminal, Sparkles } from "lucide-react";

interface SplashLoaderProps {
  onComplete: () => void;
}

export default function SplashLoader({ onComplete }: SplashLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [textIndex, setTextIndex] = useState(0);

  const loadingTexts = [
    "Initializing subspace frequency...",
    "Securing communication terminals...",
    "Injecting HTML planet metrics...",
    "Synchronizing CSS energy grids...",
    "Booting Javascript engine warp module...",
    "Establishing Cadet Command link..."
  ];

  useEffect(() => {
    // Increment loading text periodically
    const textInterval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % loadingTexts.length);
    }, 450);

    // Linear progress simulation over 2.6 seconds
    const start = Date.now();
    const duration = 2600;

    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - start;
      const calculated = Math.min((elapsed / duration) * 100, 100);
      setProgress(calculated);

      if (elapsed >= duration) {
        clearInterval(progressInterval);
        clearInterval(textInterval);
        onComplete();
      }
    }, 16);

    return () => {
      clearInterval(progressInterval);
      clearInterval(textInterval);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-950 text-white p-6 select-none overflow-hidden">
      
      {/* Background star clusters / particles simulation */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.06),transparent_55%)] pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Brand logo container with pulse / glow animations */}
      <div className="relative mb-12 flex flex-col items-center justify-center">
        
        {/* Glow behind the icon */}
        <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 blur-xl opacity-35 animate-pulse" />
        
        {/* Icon Frame */}
        <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl bg-gray-900 border border-gray-800 text-white shadow-2xl">
          <GraduationCap className="h-12 w-12 text-cyan-400 animate-bounce" />
          <Sparkles className="absolute -top-1 -right-1 h-5 w-5 text-pink-400 animate-pulse" />
        </div>
      </div>

      {/* Main Brand Typography */}
      <div className="text-center space-y-3 relative z-10">
        <h1 className="font-display text-4xl sm:text-5xl font-black tracking-tight text-white uppercase select-none">
          Future <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-500 bg-clip-text text-transparent font-extrabold">Coders</span>
        </h1>
        
        <p className="font-mono text-xs uppercase tracking-widest text-cyan-400/90 font-bold flex items-center justify-center gap-2">
          <span>Easy-To-Understand Academy</span>
        </p>

        {/* Gizzy Tech tag */}
        <div className="pt-2">
          <span className="font-mono text-[10px] text-gray-500 uppercase tracking-widest px-3 py-1 bg-gray-900/50 border border-gray-900/80 rounded-full font-semibold">
            Powered by <span className="text-pink-500 font-extrabold tracking-wider">Gizzy Tech</span>
          </span>
        </div>
      </div>

      {/* Progress & Text loaders */}
      <div className="mt-16 w-full max-w-xs space-y-3 relative z-10">
        
        {/* Loading text feedback */}
        <div className="flex items-center justify-between font-mono text-[9px] text-gray-400 uppercase tracking-wider">
          <span className="flex items-center gap-1.5 font-bold">
            <Terminal className="h-3 w-3 text-cyan-400 animate-pulse" />
            {loadingTexts[textIndex]}
          </span>
          <span className="font-extrabold text-white">{Math.round(progress)}%</span>
        </div>

        {/* Loading progress bar */}
        <div className="h-1.5 w-full bg-gray-900 border border-gray-850 rounded-full overflow-hidden p-[2px]">
          <div 
            className="h-full bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 rounded-full transition-all duration-75 shadow-lg"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Bottom version context */}
      <div className="absolute bottom-6 left-0 right-0 text-center text-[9px] font-mono text-gray-600 tracking-wider">
        CORE UPLINK VERSION 4.1.0-STABLE • ALL SYSTEMS OPERATIONAL
      </div>

    </div>
  );
}
