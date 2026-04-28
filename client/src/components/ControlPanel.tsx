import React from 'react';
import { Play, Pause, RotateCcw, SkipForward, Cpu, Layers, Hash } from 'lucide-react';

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
    <div className="glass-card p-6 flex flex-col gap-6">
      <div className="flex items-center gap-2 mb-2">
        <Cpu className="text-primary-500" size={24} />
        <h2 className="text-xl font-bold text-slate-800">Configuration</h2>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className="text-sm font-semibold text-slate-600 mb-1 block flex items-center gap-2">
            <Layers size={14} /> Total Frames
          </label>
          <input
            type="number"
            className="input-field"
            value={config.totalFrames}
            onChange={(e) => onConfigChange({ ...config, totalFrames: parseInt(e.target.value) })}
            disabled={isRunning}
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-600 mb-1 block flex items-center gap-2">
            <Hash size={14} /> Algorithm
          </label>
          <select
            className="input-field bg-slate-100"
            value={config.algorithm}
            onChange={(e) => onConfigChange({ ...config, algorithm: e.target.value })}
            disabled={isRunning}
          >
            <option value="Equal">Equal Allocation</option>
            <option value="Proportional">Proportional Allocation</option>
            <option value="Priority">Priority-based Allocation</option>
            <option value="Dynamic">Dynamic / Working Set</option>
          </select>
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-600 mb-1 block">Page Reference String</label>
          <textarea
            className="input-field h-24 resize-none"
            placeholder="e.g. 1 2 3 4 1 2 5 1 2 3 4 5"
            value={config.referenceString}
            onChange={(e) => onConfigChange({ ...config, referenceString: e.target.value })}
            disabled={isRunning}
          />
          <p className="text-[10px] text-slate-400 mt-1">Format: ProcessID:PageNum (e.g. P1:3 P2:1 P1:2)</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-4">
        {!isRunning || isPaused ? (
          <button onClick={onStart} className="premium-button flex-1 flex items-center justify-center gap-2">
            <Play size={18} fill="currentColor" /> {isPaused ? 'Resume' : 'Start'}
          </button>
        ) : (
          <button onClick={onPause} className="premium-button bg-amber-500 hover:bg-amber-600 flex-1 flex items-center justify-center gap-2">
            <Pause size={18} fill="currentColor" /> Pause
          </button>
        )}
        
        <button 
          onClick={onNext} 
          disabled={!isPaused && isRunning}
          className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
        >
          <SkipForward size={18} /> Next
        </button>

        <button onClick={onReset} className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-all flex items-center justify-center gap-2">
          <RotateCcw size={18} /> Reset
        </button>
      </div>
      
      <div className="mt-4">
        <label className="text-sm font-semibold text-slate-600 mb-1 block">Simulation Speed</label>
        <input 
          type="range" 
          min="100" 
          max="2000" 
          step="100" 
          className="w-full" 
          value={config.speed}
          onChange={(e) => onConfigChange({ ...config, speed: parseInt(e.target.value) })}
        />
        <div className="flex justify-between text-[10px] text-slate-400 mt-1">
          <span>Fast</span>
          <span>Slow</span>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
