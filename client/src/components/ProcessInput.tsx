import React from 'react';
import { Plus, Trash2, User, Ruler, Award } from 'lucide-react';
import type { Process } from '../../../server/src/algorithms';

interface ProcessInputProps {
  processes: Process[];
  onChange: (processes: Process[]) => void;
  disabled?: boolean;
}

const ProcessInput: React.FC<ProcessInputProps> = ({ processes, onChange, disabled }) => {
  const addProcess = () => {
    const id = `P${processes.length + 1}`;
    onChange([...processes, { id, name: id, size: 20, priority: 1 }]);
  };

  const removeProcess = (id: string) => {
    onChange(processes.filter(p => p.id !== id));
  };

  const updateProcess = (id: string, field: keyof Process, value: any) => {
    onChange(processes.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Processes Configuration</h3>
        <button 
          onClick={addProcess}
          disabled={disabled || processes.length >= 8}
          className="p-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-all flex items-center gap-1 text-[10px] font-bold uppercase"
        >
          <Plus size={14} /> Add Process
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {processes.map((p) => (
          <div key={p.id} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col gap-3 group transition-all hover:border-primary-500/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center text-[10px] font-black">{p.id}</div>
                <input 
                  type="text" 
                  value={p.name}
                  disabled={disabled}
                  onChange={(e) => updateProcess(p.id, 'name', e.target.value)}
                  className="bg-transparent border-none text-sm font-bold text-slate-700 dark:text-slate-200 focus:ring-0 w-24 p-0"
                />
              </div>
              <button 
                onClick={() => removeProcess(p.id)}
                disabled={disabled || processes.length <= 1}
                className="text-slate-300 hover:text-rose-500 transition-colors disabled:opacity-0"
              >
                <Trash2 size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[9px] font-black text-slate-400 uppercase mb-1 block flex items-center gap-1">
                  <Ruler size={10} /> Size
                </label>
                <input 
                  type="number" 
                  value={p.size}
                  disabled={disabled}
                  onChange={(e) => updateProcess(p.id, 'size', parseInt(e.target.value) || 1)}
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[9px] font-black text-slate-400 uppercase mb-1 block flex items-center gap-1">
                  <Award size={10} /> Priority
                </label>
                <input 
                  type="number" 
                  value={p.priority}
                  disabled={disabled}
                  onChange={(e) => updateProcess(p.id, 'priority', parseInt(e.target.value) || 1)}
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs font-bold"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProcessInput;
