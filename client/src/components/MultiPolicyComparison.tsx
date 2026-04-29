import React, { useMemo } from 'react';
import { X, ArrowRightLeft, TrendingDown, TrendingUp, Award, BarChart3, Download, Eye, CheckCircle2 } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface MultiPolicyComparisonProps {
  results: Record<string, any>;
  onClose: () => void;
  onSelectPolicy: (policyKey: string) => void;
}

const MultiPolicyComparison: React.FC<MultiPolicyComparisonProps> = ({ results, onClose, onSelectPolicy }) => {
  const policyKeys = Object.keys(results);
  
  const stats = useMemo(() => {
    let bestFaults = Infinity;
    let bestHitRatio = -1;
    let bestFaultPolicy = '';
    let bestHitPolicy = '';

    policyKeys.forEach(key => {
      const res = results[key];
      if (res.pageFaults < bestFaults) {
        bestFaults = res.pageFaults;
        bestFaultPolicy = key;
      }
      if (res.hitRatio > bestHitRatio) {
        bestHitRatio = res.hitRatio;
        bestHitPolicy = key;
      }
    });

    return { bestFaultPolicy, bestHitPolicy };
  }, [results, policyKeys]);

  const chartData = {
    labels: policyKeys.map(k => k.charAt(0).toUpperCase() + k.slice(1)),
    datasets: [
      {
        label: 'Page Faults',
        data: policyKeys.map(k => results[k].pageFaults),
        backgroundColor: 'rgba(244, 63, 94, 0.6)',
        borderColor: 'rgb(244, 63, 94)',
        borderWidth: 1,
        borderRadius: 8,
      },
      {
        label: 'Hits',
        data: policyKeys.map(k => results[k].hits),
        backgroundColor: 'rgba(16, 185, 129, 0.6)',
        borderColor: 'rgb(16, 185, 129)',
        borderWidth: 1,
        borderRadius: 8,
      }
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#94a3b8',
          font: { weight: 'bold', size: 10 }
        }
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
        ticks: { color: '#94a3b8' }
      },
      x: {
        grid: { display: false },
        ticks: { color: '#94a3b8' }
      }
    }
  };

  const exportPDF = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-300 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-[1600px] min-h-[90vh] rounded-[40px] shadow-2xl flex flex-col overflow-hidden border border-white/10 my-8">
        {/* Header */}
        <div className="p-6 md:p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-10 no-print">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-600 text-white rounded-2xl shadow-lg shadow-primary-600/20">
              <BarChart3 size={24} />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-black tracking-tight uppercase">Comparative Analysis Dashboard</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Multi-Policy Performance Audit</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={exportPDF}
              className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-200 transition-all"
            >
              <Download size={16} /> Export Report
            </button>
            <button 
              onClick={onClose}
              className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 md:p-12 space-y-12">
          {/* Top Row: Highlights & Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-6">
              <div className="p-8 glass-card border-emerald-500/20 bg-emerald-500/5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Award size={80} />
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Top Performer</p>
                <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 uppercase">Best Policy</h3>
                <div className="mt-6">
                  <div className="flex items-center gap-3 text-3xl font-black text-emerald-500">
                    {stats.bestFaultPolicy.toUpperCase()}
                  </div>
                  <p className="text-xs font-bold text-slate-500 mt-2">Achieved lowest Page Faults ({results[stats.bestFaultPolicy].pageFaults}) and highest efficiency.</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-6 glass-card text-center">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Avg. Faults</p>
                  <p className="text-2xl font-black text-slate-800 dark:text-slate-100">
                    {(policyKeys.reduce((acc, k) => acc + results[k].pageFaults, 0) / policyKeys.length).toFixed(1)}
                  </p>
                </div>
                <div className="p-6 glass-card text-center">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Avg. Hit Ratio</p>
                  <p className="text-2xl font-black text-slate-800 dark:text-slate-100">
                    {(policyKeys.reduce((acc, k) => acc + results[k].hitRatio, 0) / policyKeys.length * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 glass-card p-8 min-h-[300px]">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Faults vs Hits Distribution</h3>
              </div>
              <div className="h-[250px]">
                <Bar data={chartData} options={chartOptions} />
              </div>
            </div>
          </div>

          {/* Policy Cards Grid */}
          <div className="space-y-6">
            <h3 className="text-lg font-black uppercase tracking-tight flex items-center gap-2">
              <Award className="text-primary-600" size={20} /> Policy Scorecards
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
              {policyKeys.map(key => {
                const res = results[key];
                const isBest = key === stats.bestFaultPolicy;
                return (
                  <div key={key} className={`group relative p-6 rounded-[32px] border transition-all duration-500 hover:-translate-y-2 ${isBest ? 'bg-primary-600 text-white border-primary-500 shadow-2xl shadow-primary-600/20' : 'bg-white dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 hover:border-primary-500/30'}`}>
                    {isBest && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-amber-400 text-slate-900 text-[10px] font-black uppercase rounded-full shadow-lg flex items-center gap-1">
                        <Award size={12} /> Best
                      </div>
                    )}
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="text-sm font-black uppercase tracking-wider">{key}</h4>
                      <div className={`p-2 rounded-xl ${isBest ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-700'}`}>
                        <ArrowRightLeft size={16} />
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex justify-between items-end">
                        <span className={`text-[10px] font-bold uppercase ${isBest ? 'text-primary-100' : 'text-slate-400'}`}>Faults</span>
                        <span className="text-2xl font-black">{res.pageFaults}</span>
                      </div>
                      <div className="flex justify-between items-end">
                        <span className={`text-[10px] font-bold uppercase ${isBest ? 'text-primary-100' : 'text-slate-400'}`}>Hit Ratio</span>
                        <span className="text-xl font-black">{(res.hitRatio * 100).toFixed(1)}%</span>
                      </div>
                    </div>

                    <div className="mt-6 pt-6 border-t border-white/10 flex gap-2 no-print">
                      <button 
                        onClick={() => onSelectPolicy(key)}
                        className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${isBest ? 'bg-white text-primary-600 hover:bg-slate-50' : 'bg-primary-600 text-white hover:bg-primary-700'}`}
                      >
                        <Eye size={14} /> View Steps
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Comparison Table */}
          <div className="space-y-6">
            <h3 className="text-lg font-black uppercase tracking-tight">Metric Breakdown Table</h3>
            <div className="border border-slate-100 dark:border-slate-800 rounded-[32px] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-800/50">
                  <tr>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Allocation Policy</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Frame Distribution</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Faults</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Hits</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Hit Ratio</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {policyKeys.map((key) => {
                    const res = results[key];
                    const isBest = key === stats.bestFaultPolicy;
                    return (
                      <tr key={key} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${isBest ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></div>
                            <span className="text-sm font-black text-slate-700 dark:text-slate-200 uppercase">{key}</span>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex flex-wrap gap-2">
                            {res.allocation.map((a: any) => (
                              <span key={a.processId} className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-[9px] font-bold text-slate-500">
                                {a.processId}={a.framesAllocated}
                              </span>
                            ))}
                            {res.allocation.length === 0 && <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Shared (Global)</span>}
                          </div>
                        </td>
                        <td className="px-8 py-5 text-center font-black text-rose-500">{res.pageFaults}</td>
                        <td className="px-8 py-5 text-center font-black text-emerald-500">{res.hits}</td>
                        <td className="px-8 py-5 text-center font-black">{(res.hitRatio * 100).toFixed(1)}%</td>
                        <td className="px-8 py-5 text-center">
                          {isBest ? (
                            <span className="px-3 py-1 bg-emerald-100 text-emerald-600 rounded-full text-[9px] font-black uppercase flex items-center justify-center gap-1 mx-auto w-fit">
                              <CheckCircle2 size={12} /> Optimal
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-slate-100 text-slate-400 rounded-full text-[9px] font-black uppercase mx-auto w-fit block">Standard</span>
                          )}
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
        <div className="p-8 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-center no-print">
          <button 
            onClick={onClose}
            className="px-12 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl"
          >
            Exit Analysis
          </button>
        </div>
      </div>
    </div>
  );
};

export default MultiPolicyComparison;
