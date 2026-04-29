import React from 'react';
import { BookOpen, HelpCircle, CheckCircle2, AlertCircle, Layers, MousePointer2 } from 'lucide-react';

const LearningMode: React.FC = () => {
  const concepts = [
    {
      title: "What is Paging?",
      icon: <Layers size={18} />,
      content: "A memory management scheme that eliminates the need for contiguous allocation of physical memory. It divides process memory into 'pages' and physical memory into 'frames'."
    },
    {
      title: "Frame Allocation",
      icon: <MousePointer2 size={18} />,
      content: "The process of deciding how many frames should be assigned to each active process. It can be Equal, Proportional (by size), or Priority-based."
    },
    {
      title: "Local vs Global Replacement",
      icon: <HelpCircle size={18} />,
      content: "Strict Distinction: In Local mode, frames are partitioned; a process can ONLY replace its own frames. In Global mode, no partitioning exists; any process can use any frame."
    },
    {
      title: "Page Fault & Hit",
      icon: <AlertCircle size={18} />,
      content: "A 'Fault' occurs when a requested page is not in memory. A 'Hit' occurs when the page is already present, requiring no disk access."
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl">
          <BookOpen size={24} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight">Theory & Concepts</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Mastering Memory Management</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {concepts.map((c, i) => (
          <div key={i} className="p-6 glass-card border-indigo-500/10 hover:border-indigo-500/30 group transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="text-indigo-500 group-hover:scale-110 transition-transform">
                {c.icon}
              </div>
              <h3 className="font-black text-slate-700 dark:text-slate-200 text-sm uppercase tracking-wide">{c.title}</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              {c.content}
            </p>
          </div>
        ))}
      </div>

      <div className="p-8 glass-card bg-emerald-500/5 border-emerald-500/20">
        <div className="flex items-center gap-3 mb-6">
          <CheckCircle2 className="text-emerald-500" />
          <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">Performance Metrics Explained</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest block mb-1">Hit Ratio</span>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">The percentage of memory accesses that were satisfied by physical memory without a fault.</p>
          </div>
          <div>
            <span className="text-[10px] font-black text-rose-600 dark:text-rose-400 uppercase tracking-widest block mb-1">Fault Ratio</span>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">The inverse of Hit Ratio; indicates how often the system had to fetch from disk (high is bad).</p>
          </div>
          <div>
            <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest block mb-1">Thrashing</span>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">When high fault rates cause the system to spend more time paging than executing code.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningMode;
