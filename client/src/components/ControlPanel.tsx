import React from 'react';
import { Play, Pause, RotateCcw, SkipForward, Cpu, Layers, Hash, Zap, RefreshCw, Target } from 'lucide-react';
import ProcessInput from './ProcessInput';
import { SAMPLE_TEST_CASES } from '../testCases';

interface ControlPanelProps {
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onNext: () => void;
  isPaused: boolean;
  isRunning: boolean;
  onConfigChange: (config: any) => void;
  config: any;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  onStart,
  onPause,
  onReset,
  onNext,
  isPaused,
  isRunning,
  onConfigChange,
  config
}) => {
  return (
    <div className="glass-card p-6 flex flex-col gap-6 h-full overflow-y-auto custom-scrollbar">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-xl">
            <Cpu size={24} />
          </div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Simulator Settings</h2>
        </div>
        
        <select 
          onChange={(e) => {
            const tc = SAMPLE_TEST_CASES.find(t => t.name === e.target.value);
            if (tc) {
              onConfigChange({ ...config, ...tc, speed: config.speed });
            }
          }}
          className="text-[10px] font-black uppercase tracking-widest bg-slate-100 dark:bg-slate-800 border-none rounded-xl px-3 py-2 cursor-pointer outline-none focus:ring-2 focus:ring-primary-500/20"
        >
          <option value="">Load Sample</option>
          {SAMPLE_TEST_CASES.map(tc => <option key={tc.name} value={tc.name}>{tc.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Core Config */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 mb-2 block uppercase tracking-wider flex items-center gap-2">
              <Layers size={14} /> Total Frames
            </label>
            <input
              type="number"
              className="input-field"
              value={config.totalFrames}
              onChange={(e) => onConfigChange({ ...config, totalFrames: parseInt(e.target.value) || 0 })}
              disabled={isRunning}
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 mb-2 block uppercase tracking-wider flex items-center gap-2">
              <Target size={14} /> Allocation
            </label>
            <select
              className="input-field appearance-none cursor-pointer"
              value={config.allocationPolicy}
              onChange={(e) => onConfigChange({ ...config, allocationPolicy: e.target.value })}
              disabled={isRunning}
            >
              <option value="Equal">Equal</option>
              <option value="Proportional">Proportional</option>
              <option value="Priority">Priority</option>
              <option value="Dynamic">Dynamic</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 mb-2 block uppercase tracking-wider flex items-center gap-2">
              <RefreshCw size={14} /> Replacement
            </label>
            <select
              className="input-field appearance-none cursor-pointer"
              value={config.replacementAlgorithm}
              onChange={(e) => onConfigChange({ ...config, replacementAlgorithm: e.target.value })}
              disabled={isRunning}
            >
              <option value="FIFO">FIFO</option>
              <option value="LRU">LRU</option>
              <option value="Optimal">Optimal</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 mb-2 block uppercase tracking-wider flex items-center gap-2">
              <Layers size={14} /> Scope
            </label>
            <select
              className="input-field appearance-none cursor-pointer"
              value={config.allocationPolicy === 'Global' ? 'Global' : config.replacementScope}
              onChange={(e) => onConfigChange({ ...config, replacementScope: e.target.value })}
              disabled={isRunning || config.allocationPolicy === 'Global'}
            >
              <option value="Local">Local</option>
              <option value="Global">Global</option>
            </select>
          </div>
        </div>

        {/* Process Config */}
        <ProcessInput 
          processes={config.processes} 
          onChange={(procs) => onConfigChange({ ...config, processes: procs })}
          disabled={isRunning}
        />

        {/* Page References */}
        <div>
          <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 mb-2 block uppercase tracking-wider">Page Reference String</label>
          <textarea
            className="input-field h-24 resize-none leading-relaxed"
            placeholder="e.g. P1:3 P2:1 P1:2"
            value={config.referenceString}
            onChange={(e) => onConfigChange({ ...config, referenceString: e.target.value })}
            disabled={isRunning}
          />
          <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-2 font-medium italic">PID:PageNum (e.g. P1:3 P2:1)</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 mt-auto pt-6 border-t border-slate-100 dark:border-slate-800">
        <div className="flex gap-2">
          {!isRunning || isPaused ? (
            <button onClick={onStart} className="premium-button flex-1 py-4 text-sm">
              <Play size={18} fill="currentColor" /> {isPaused ? 'Resume Simulation' : 'Start Simulation'}
            </button>
          ) : (
            <button onClick={onPause} className="premium-button bg-amber-500 hover:bg-amber-600 shadow-amber-500/20 flex-1 py-4 text-sm">
              <Pause size={18} fill="currentColor" /> Pause Simulation
            </button>
          )}
          
          <button 
            onClick={onNext} 
            disabled={!isPaused && isRunning}
            className="px-6 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 transition-all flex items-center justify-center border border-slate-200 dark:border-slate-700/50"
          >
            <SkipForward size={24} />
          </button>
        </div>

        <button onClick={onReset} className="w-full py-3 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex items-center justify-center gap-2 font-black text-[10px] uppercase tracking-widest border border-slate-200 dark:border-slate-700/50">
          <RotateCcw size={16} /> Reset Full Simulator
        </button>
      </div>
      
      <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Zap size={12} className="text-amber-500" /> Animation Speed
          </label>
          <span className="text-[10px] font-bold text-primary-600 dark:text-primary-400">{config.speed}ms</span>
        </div>
        <input 
          type="range" 
          min="50" 
          max="1500" 
          step="50" 
          className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary-600" 
          value={config.speed}
          onChange={(e) => onConfigChange({ ...config, speed: parseInt(e.target.value) })}
        />
        <div className="flex justify-between text-[8px] font-black text-slate-400 mt-2 uppercase tracking-tighter">
          <span>High Speed</span>
          <span>Slow Mo</span>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
