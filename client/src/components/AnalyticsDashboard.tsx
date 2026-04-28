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
import { Line, Bar } from 'react-chartjs-2';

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
        backgroundColor: 'rgba(14, 165, 233, 0.1)',
        tension: 0.4,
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
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0,0,0,0.05)',
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="glass-card p-6 min-h-[300px]">
        <h3 className="text-sm font-bold text-slate-400 uppercase mb-4">Page Faults over Time</h3>
        <div className="h-64">
          <Line data={pageFaultData} options={options} />
        </div>
      </div>

      <div className="glass-card p-6 min-h-[300px]">
        <h3 className="text-sm font-bold text-slate-400 uppercase mb-4">Allocation Analysis</h3>
        <div className="flex flex-col gap-4 mt-10">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-xs text-slate-500 font-medium">Memory Utilization</p>
            <div className="flex items-center gap-4 mt-1">
              <div className="flex-1 h-3 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${visibleSteps.length > 0 ? (Object.keys(visibleSteps[currentStepIdx].frameTable).length / 20) * 100 : 0}%` }}
                ></div>
              </div>
              <span className="text-sm font-bold">{visibleSteps.length > 0 ? Math.round((Object.keys(visibleSteps[currentStepIdx].frameTable).length / 20) * 100) : 0}%</span>
            </div>
          </div>
          
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-xs text-slate-500 font-medium">Simulation Insight</p>
            <p className="text-sm font-bold text-slate-700 mt-1">
              {currentStepIdx > 5 && visibleSteps.filter(s => !s.isHit).length / visibleSteps.length > 0.6 
                ? "🚀 High fault rate detected. Potential thrashing!" 
                : "✅ System performance is within stable limits."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
