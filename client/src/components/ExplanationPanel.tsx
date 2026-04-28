import React, { useEffect, useRef } from 'react';
import { Info, Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ExplanationPanelProps {
  explanation: string;
  isVoiceEnabled: boolean;
  onToggleVoice: () => void;
  step: number;
}

const ExplanationPanel: React.FC<ExplanationPanelProps> = ({
  explanation,
  isVoiceEnabled,
  onToggleVoice,
  step
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [explanation]);

  return (
    <div className="glass-card p-6 flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Info className="text-primary-500" size={20} />
          <h2 className="text-xl font-bold text-slate-800 font-primary">Step Explanation</h2>
        </div>
        
        <button 
          onClick={onToggleVoice}
          className={`p-2 rounded-full transition-all ${isVoiceEnabled ? 'bg-primary-100 text-primary-600' : 'bg-slate-100 text-slate-400'}`}
        >
          {isVoiceEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-4 pr-2 scroll-smooth"
      >
        <AnimatePresence mode="popLayout">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="p-4 bg-primary-50 border-l-4 border-primary-500 rounded-r-lg"
          >
            <div className="text-xs font-bold text-primary-600 uppercase mb-1">Step {step}</div>
            <p className="text-slate-700 leading-relaxed font-medium">
              {explanation || "Welcome! Configure the simulation and press Start to begin."}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
      
      <div className="mt-4 pt-4 border-t border-slate-100">
        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Analysis Gem</div>
        <p className="text-xs text-slate-500 italic mt-1 font-primary">
          "Proportional allocation reduces page faults for memory-intensive processes by respecting their larger footprint."
        </p>
      </div>
    </div>
  );
};

export default ExplanationPanel;
