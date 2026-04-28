import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Frame {
  processId: string;
  pageNumber: number;
}

interface MemoryGridProps {
  frames: Record<number, Frame>;
  totalFrames: number;
  activeProcessId: string | null;
  faultFrameIndex: number | null;
  hitFrameIndex: number | null;
}

const MemoryGrid: React.FC<MemoryGridProps> = ({
  frames,
  totalFrames,
  activeProcessId,
  faultFrameIndex,
  hitFrameIndex
}) => {
  const getProcessColor = (pid: string) => {
    const colors: Record<string, string> = {
      P1: 'bg-blue-400 border-blue-600',
      P2: 'bg-emerald-400 border-emerald-600',
      P3: 'bg-amber-400 border-amber-600',
      P4: 'bg-purple-400 border-purple-600',
      P5: 'bg-rose-400 border-rose-600',
    };
    return colors[pid] || 'bg-slate-400 border-slate-600';
  };

  return (
    <div className="glass-card p-6 h-full">
      <h2 className="text-xl font-bold text-slate-800 mb-6 font-primary text-center">Memory Frame Table</h2>
      
      <div className="grid grid-cols-5 md:grid-cols-10 gap-3">
        {Array.from({ length: totalFrames }).map((_, idx) => {
          const frame = frames[idx];
          const isFault = faultFrameIndex === idx;
          const isHit = hitFrameIndex === idx;
          const isActive = frame && frame.processId === activeProcessId;

          return (
            <motion.div
              key={idx}
              initial={false}
              animate={{
                scale: isFault || isHit ? 1.1 : 1,
                borderColor: isFault ? '#ef4444' : isHit ? '#22c55e' : 'rgba(255,255,255,0.2)',
                borderWidth: isFault || isHit ? 3 : 1
              }}
              className={`
                aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all duration-300
                ${frame ? getProcessColor(frame.processId).split(' ')[0] : 'bg-slate-200'}
                ${frame ? 'shadow-md border' : 'border-dashed border-2 border-slate-300'}
                ${isActive ? 'ring-2 ring-white ring-offset-2' : ''}
              `}
            >
              <div className="text-[10px] absolute top-1 left-2 font-bold text-slate-900/50">#{idx}</div>
              
              <AnimatePresence mode="wait">
                {frame ? (
                  <motion.div
                    key={`${frame.processId}-${frame.pageNumber}`}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    className="flex flex-col items-center"
                  >
                    <span className="text-xs font-black text-white">{frame.processId}</span>
                    <span className="text-lg font-bold text-white leading-none">P{frame.pageNumber}</span>
                  </motion.div>
                ) : (
                  <div className="text-slate-400 font-medium">Free</div>
                )}
              </AnimatePresence>

              {isFault && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 bg-red-500/20 rounded-xl flex items-center justify-center pointer-events-none"
                >
                  <span className="bg-red-500 text-white text-[10px] font-bold px-1 rounded uppercase">Fault</span>
                </motion.div>
              )}
              {isHit && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 bg-green-500/20 rounded-xl flex items-center justify-center pointer-events-none"
                >
                  <span className="bg-green-500 text-white text-[10px] font-bold px-1 rounded uppercase">Hit</span>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
      
      <div className="mt-8 flex flex-wrap justify-center gap-4 border-t pt-4">
        {['P1', 'P2', 'P3', 'P4', 'P5'].map(pid => (
          <div key={pid} className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${getProcessColor(pid).split(' ')[0]}`}></div>
            <span className="text-xs font-semibold text-slate-600">{pid}</span>
          </div>
        ))}
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-slate-200"></div>
          <span className="text-xs font-semibold text-slate-600">Free</span>
        </div>
      </div>
    </div>
  );
};

export default MemoryGrid;
