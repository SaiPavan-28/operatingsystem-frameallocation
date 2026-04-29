import React, { useEffect, useRef } from 'react';
import { Info, Volume2, VolumeX, Sparkles } from 'lucide-react';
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
    <div className="glass-card p-6 flex flex-col h-full overflow-hidden border-primary-500/10">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-500/10 text-primary-500 rounded-xl">
            <Info size={20} />
          </div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-primary">Step Details</h2>
        </div>
        
        <button 
          onClick={onToggleVoice}
          title={isVoiceEnabled ? "Disable Text-to-Speech" : "Enable Text-to-Speech"}
          className={`p-2.5 rounded-xl transition-all shadow-sm ${isVoiceEnabled ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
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
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-5 bg-primary-50/50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/30 rounded-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-3 opacity-10">
              <Sparkles size={40} className="text-primary-500" />
            </div>
            
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 bg-primary-600 text-[10px] font-black text-white rounded-md uppercase tracking-tighter">Step {step}</span>
              <div className="h-px flex-1 bg-primary-200/30 dark:bg-primary-800/20"></div>
            </div>
            
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-semibold text-sm">
              {explanation || "Ready to begin. Configure your simulation parameters and press 'Start' to see the frame allocation policy in action."}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
      
      <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800/50">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles size={14} className="text-amber-500" />
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest">Dynamic Insight</span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 italic leading-relaxed font-medium">
          "Proper allocation prevents 'Thrashing'—a state where the system spends more time swapping pages than executing instructions."
        </p>
      </div>
    </div>
  );
};

export default ExplanationPanel;
