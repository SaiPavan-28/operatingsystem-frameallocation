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
  partitions?: Record<string, { start: number; end: number }>;
}

const MemoryGrid: React.FC<MemoryGridProps> = ({
  frames,
  totalFrames,
  activeProcessId,
  faultFrameIndex,
  hitFrameIndex,
  partitions
}) => {
  const getProcessColor = (pid: string) => {
    const colors: Record<string, string> = {
      P1: 'bg-blue-500 shadow-blue-500/30 border-blue-600',
      P2: 'bg-emerald-500 shadow-emerald-500/30 border-emerald-600',
      P3: 'bg-amber-500 shadow-amber-500/30 border-amber-600',
      P4: 'bg-purple-500 shadow-purple-500/30 border-purple-600',
      P5: 'bg-rose-500 shadow-rose-500/30 border-rose-600',
      P6: 'bg-indigo-500 shadow-indigo-500/30 border-indigo-600',
      P7: 'bg-cyan-500 shadow-cyan-500/30 border-cyan-600',
      P8: 'bg-teal-500 shadow-teal-500/30 border-teal-600',
    };
    return colors[pid] || 'bg-slate-400 border-slate-500';
  };

  const renderFrame = (idx: number) => {
    const frame = frames[idx];
    const isFault = faultFrameIndex === idx;
    const isHit = hitFrameIndex === idx;
    const isActive = frame && frame.processId === activeProcessId;

    return (
      <motion.div
        key={idx}
        initial={false}
        animate={{
          scale: isFault || isHit ? 1.05 : 1,
          borderColor: isFault ? '#ef4444' : isHit ? '#22c55e' : isActive ? '#3b82f6' : 'transparent',
          borderWidth: isFault || isHit || isActive ? 3 : 1
        }}
        className={`
          aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all duration-300
          ${frame ? getProcessColor(frame.processId).split(' ')[0] : 'bg-slate-100 dark:bg-slate-800/50'}
          ${frame ? 'shadow-lg border' : 'border-dashed border-2 border-slate-300 dark:border-slate-700/50'}
          ${isActive ? 'z-10 shadow-xl' : ''}
        `}
      >
        <div className={`text-[8px] absolute top-1 left-1.5 font-black ${frame ? 'text-white/50' : 'text-slate-400'}`}>#{idx}</div>
        
        <AnimatePresence mode="wait">
          {frame ? (
            <motion.div
              key={`${frame.processId}-${frame.pageNumber}`}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="flex flex-col items-center"
            >
              <span className="text-[10px] font-black text-white/80 leading-none mb-0.5">{frame.processId}</span>
              <span className="text-lg font-black text-white leading-none">P{frame.pageNumber}</span>
            </motion.div>
          ) : (
            <div className="text-[8px] text-slate-400 dark:text-slate-600 font-black uppercase tracking-widest">Free</div>
          )}
        </AnimatePresence>

        {isFault && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[7px] font-black px-1 rounded shadow-lg uppercase z-20"
          >
            Fault
          </motion.div>
        )}
        {isHit && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute -top-1.5 -right-1.5 bg-green-600 text-white text-[7px] font-black px-1 rounded shadow-lg uppercase z-20"
          >
            Hit
          </motion.div>
        )}
      </motion.div>
    );
  };

  if (partitions) {
    return (
      <div className="glass-card p-6 h-full flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 font-primary">Partitioned Physical Memory</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Strict Local Frame Allocation</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <span className="text-[9px] font-black text-slate-400 uppercase">Hit</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-red-500"></div>
              <span className="text-[9px] font-black text-slate-400 uppercase">Fault</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {Object.entries(partitions).map(([pid, range]) => (
            <div key={pid} className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <span className={`text-[10px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded ${getProcessColor(pid).split(' ')[0]} text-white shadow-sm`}>
                  Partition: {pid} (Frames {range.start}-{range.end})
                </span>
                <span className="text-[9px] font-bold text-slate-400">
                  {range.end - range.start + 1} Frames Allocated
                </span>
              </div>
              <div className="p-3 bg-slate-50/50 dark:bg-slate-900/30 rounded-2xl border border-slate-100 dark:border-slate-800 grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-3">
                {Array.from({ length: range.end - range.start + 1 }).map((_, i) => renderFrame(range.start + i))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Global View
  return (
    <div className="glass-card p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 font-primary">Global Memory Pool</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">No Partitions - Shared Access</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Hit</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Fault</span>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-10 lg:grid-cols-12 gap-4">
        {Array.from({ length: totalFrames }).map((_, idx) => renderFrame(idx))}
      </div>
    </div>
  );
};

export default MemoryGrid;
