import React from 'react';
import { Info, HelpCircle } from 'lucide-react';

interface AllocationInfoProps {
  currentAlgo: string;
}

const AllocationInfo: React.FC<AllocationInfoProps> = ({ currentAlgo }) => {
  const getAlgoDetails = (algo: string) => {
    switch (algo) {
      case 'Equal':
        return {
          title: 'Equal Allocation',
          description: 'Splits available frames equally among all processes. If there are 100 frames and 5 processes, each gets 20 frames.',
          pros: 'Simple, fair regardless of process size.',
          cons: 'Inefficient if processes have vastly different sizes.'
        };
      case 'Proportional':
        return {
          title: 'Proportional Allocation',
          description: 'Allocates frames based on the size of the process. A process needing 200 pages gets twice as many frames as one needing 100.',
          pros: 'Respects process memory demands, reduces page faults for large apps.',
          cons: 'More complex to calculate dynamically.'
        };
      case 'Priority':
        return {
          title: 'Priority Allocation',
          description: 'Uses process priority instead of (or in addition to) size to decide frame counts. High-priority processes get more frames.',
          pros: 'Ensures critical system tasks run smoothly without page faults.',
          cons: 'Lower priority processes may suffer from "starvation".'
        };
      case 'Dynamic':
        return {
          title: 'Dynamic / Working Set',
          description: 'Allocates frames based on the current "Working Set" of pages a process is actively using. Adjusts as the process runs.',
          pros: 'Most efficient; minimizes total system page faults.',
          cons: 'Requires hardware support and complex tracking.'
        };
      default:
        return null;
    }
  };

  const details = getAlgoDetails(currentAlgo);

  if (!details) return null;

  return (
    <div className="glass-card p-5 border-l-4 border-l-primary-500 bg-primary-50/20 dark:bg-primary-950/20">
      <div className="flex items-center gap-3 mb-3">
        <div className="p-1.5 bg-primary-600 text-white rounded-lg">
          <HelpCircle size={16} />
        </div>
        <h3 className="font-bold text-slate-800 dark:text-slate-100">{details.title}</h3>
      </div>
      
      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4 font-medium">
        {details.description}
      </p>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <span className="text-[9px] font-black text-green-600 dark:text-green-400 uppercase tracking-widest block">Advantage</span>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold leading-tight">{details.pros}</p>
        </div>
        <div className="space-y-1">
          <span className="text-[9px] font-black text-rose-600 dark:text-rose-400 uppercase tracking-widest block">Trade-off</span>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold leading-tight">{details.cons}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-[9px] text-slate-400 font-bold uppercase tracking-tighter italic">
        <Info size={10} />
        <span>Allocation Policy affects the frequency of page replacements.</span>
      </div>
    </div>
  );
};

export default AllocationInfo;
