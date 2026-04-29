import React from 'react';
import { X, ArrowRightLeft, TrendingDown, TrendingUp } from 'lucide-react';

interface ComparisonViewProps {
  result1: any;
  result2: any;
  onClose: () => void;
}

const ComparisonView: React.FC<ComparisonViewProps> = ({ result1, result2, onClose }) => {
  const getComparisonStats = (r1: any, r2: any) => {
    const faultDiff = r2.pageFaults - r1.pageFaults;
    const hitRatioDiff = (r2.hitRatio - r1.hitRatio) * 100;
    
    return {
      faultDiff,
      hitRatioDiff: hitRatioDiff.toFixed(1),
      isR2Better: faultDiff < 0
    };
  };

  const stats = getComparisonStats(result1, result2);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 w-full max-w-[1400px] h-[90vh] rounded-[40px] shadow-2xl flex flex-col overflow-hidden border border-white/10">
        {/* Header */}
        <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-2xl">
              <ArrowRightLeft size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight uppercase">Policy Comparison Analysis</h2>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Side-by-Side Performance Audit</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-12 space-y-12">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 glass-card border-primary-500/20 bg-primary-500/5">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Primary Metric</p>
              <h3 className="text-3xl font-black text-slate-800 dark:text-slate-100">Page Fault Delta</h3>
              <div className={`mt-6 flex items-center gap-3 text-2xl font-black ${stats.faultDiff <= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                {stats.faultDiff <= 0 ? <TrendingDown /> : <TrendingUp />}
                {Math.abs(stats.faultDiff)} {stats.faultDiff <= 0 ? 'Fewer Faults' : 'More Faults'}
              </div>
            </div>

            <div className="p-8 glass-card">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Simulation A</p>
              <h3 className="text-xl font-bold mb-4">{result1.configName}</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500 uppercase">Faults</span>
                  <span className="text-lg font-black">{result1.pageFaults}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500 uppercase">Hit Ratio</span>
                  <span className="text-lg font-black">{(result1.hitRatio * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>

            <div className="p-8 glass-card">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Simulation B</p>
              <h3 className="text-xl font-bold mb-4">{result2.configName}</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500 uppercase">Faults</span>
                  <span className="text-lg font-black">{result2.pageFaults}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500 uppercase">Hit Ratio</span>
                  <span className="text-lg font-black">{(result2.hitRatio * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Breakdown */}
          <div className="space-y-6">
            <h3 className="text-lg font-black uppercase tracking-tight">Step-by-Step Contrast</h3>
            <div className="border border-slate-100 dark:border-slate-800 rounded-[32px] overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/50">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Step</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Request</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-center">{result1.configName}</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-center">{result2.configName}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {result1.steps.map((step: any, idx: number) => {
                    const step2 = result2.steps[idx];
                    return (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="px-6 py-4 text-xs font-bold text-slate-400">#{step.step}</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-lg text-xs font-black">
                            {step.processId}:{step.pageNumber}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${step.isHit ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                            {step.isHit ? 'Hit' : 'Fault'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${step2?.isHit ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                            {step2?.isHit ? 'Hit' : 'Fault'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-8 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-center">
          <button 
            onClick={onClose}
            className="px-12 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all"
          >
            Close Analysis
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComparisonView;
