import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface AnalyticsDashboardProps {
  steps: any[];
  currentStepIdx: number;
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ steps, currentStepIdx }) => {
  const isDark = document.documentElement.classList.contains('dark');
  const visibleSteps = steps.slice(0, currentStepIdx + 1);
  
  const pageFaultData = {
    labels: visibleSteps.map(s => `S${s.step}`),
    datasets: [
      {
        label: 'Cumulative Page Faults',
        data: visibleSteps.reduce((acc: number[], curr, idx) => {
          const prevFaults = idx > 0 ? acc[idx - 1] : 0;
          acc.push(prevFaults + (curr.isHit ? 0 : 1));
          return acc;
        }, []),
        fill: true,
        borderColor: '#0ea5e9',
        backgroundColor: isDark ? 'rgba(14, 165, 233, 0.2)' : 'rgba(14, 165, 233, 0.1)',
        tension: 0.4,
        pointBackgroundColor: '#0ea5e9',
        pointBorderColor: isDark ? '#0f172a' : '#fff',
        pointHoverRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: isDark ? '#1e293b' : '#fff',
        titleColor: isDark ? '#f1f5f9' : '#0f172a',
        bodyColor: isDark ? '#94a3b8' : '#475569',
        borderColor: isDark ? '#334155' : '#e2e8f0',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 12,
        displayColors: false,
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
        },
        ticks: {
          color: isDark ? '#64748b' : '#94a3b8',
          font: { size: 10, weight: 'bold' }
        }
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: isDark ? '#64748b' : '#94a3b8',
          font: { size: 10, weight: 'bold' }
        }
      },
    },
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="glass-card p-6 min-h-[300px] flex flex-col">
        <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-6">Performance Timeline</h3>
        <div className="flex-1 min-h-[200px]">
          <Line data={pageFaultData} options={options as any} />
        </div>
      </div>

      <div className="glass-card p-6 min-h-[300px] flex flex-col">
        <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-6">Memory Utilization</h3>
        <div className="flex flex-col gap-5 mt-4">
          <div className="p-5 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-center mb-3">
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest">Physical Frames Used</p>
              <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                {visibleSteps.length > 0 ? Math.round((Object.keys(visibleSteps[currentStepIdx].frameTable).length / 20) * 100) : 0}%
              </span>
            </div>
            <div className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
              <div 
                className="h-full bg-emerald-500 rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                style={{ width: `${visibleSteps.length > 0 ? (Object.keys(visibleSteps[currentStepIdx].frameTable).length / 20) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
          
          <div className="p-5 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800">
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mb-2">Simulation Status</p>
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full animate-pulse ${currentStepIdx > 5 && visibleSteps.filter(s => !s.isHit).length / visibleSteps.length > 0.6 ? 'bg-rose-500' : 'bg-emerald-500'}`}></div>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                {currentStepIdx > 5 && visibleSteps.filter(s => !s.isHit).length / visibleSteps.length > 0.6 
                  ? "Critical: Thrashing Warning" 
                  : "Stable: Healthy Allocation"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
