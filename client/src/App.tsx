import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ControlPanel from './components/ControlPanel';
import MemoryGrid from './components/MemoryGrid';
import ExplanationPanel from './components/ExplanationPanel';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import AllocationInfo from './components/AllocationInfo';
import LearningMode from './components/LearningMode';
import ComparisonView from './components/ComparisonView';
import MultiPolicyComparison from './components/MultiPolicyComparison';
import { useVoiceCommands } from './hooks/useVoiceCommands';
import { Activity, Brain, BarChart3, Moon, Sun, MessageSquare, Mic, Info, BookOpen, Download, LayoutPanelLeft, ArrowRightLeft, Save, Zap } from 'lucide-react';

function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  const [activeTab, setActiveTab] = useState<'simulator' | 'learning'>('simulator');
  const [savedSimulations, setSavedSimulations] = useState<any[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [comparisonPair, setComparisonPair] = useState<[any, any] | null>(null);
  const [isComparingAll, setIsComparingAll] = useState(false);
  const [allPoliciesResults, setAllPoliciesResults] = useState<Record<string, any>>({});
  const [isBatchRunning, setIsBatchRunning] = useState(false);

  const [config, setConfig] = useState({
    totalFrames: 10,
    allocationPolicy: 'Equal',
    replacementAlgorithm: 'FIFO',
    replacementScope: 'Local',
    processes: [
      { id: 'P1', name: 'Browser', size: 20, priority: 2 },
      { id: 'P2', name: 'Database', size: 50, priority: 5 },
      { id: 'P3', name: 'Music', size: 10, priority: 1 },
    ],
    referenceString: 'P1:1 P2:1 P1:2 P3:1 P2:2 P1:1 P3:2 P2:1 P1:3 P3:1',
    speed: 800
  });

  const [simulationData, setSimulationData] = useState<any>(null);
  const [currentStepIdx, setCurrentStepIdx] = useState(-1);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [recognizedCommand, setRecognizedCommand] = useState('');

  const timerRef = useRef<any>(null);

  // Sync dark mode
  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  const startSimulation = async () => {
    if (isPaused) {
      setIsPaused(false);
      return;
    }

    try {
      const parseRefs = (str: string) => {
        return str.trim().split(/\s+/).map(ref => {
          const [pid, pnum] = ref.split(':');
          return { processId: pid, pageNumber: parseInt(pnum) || 0 };
        });
      };

      const response = await axios.post('http://localhost:5000/simulate', {
        totalFrames: config.totalFrames,
        processes: config.processes,
        pageReferences: parseRefs(config.referenceString),
        allocationPolicy: config.allocationPolicy,
        replacementAlgorithm: config.replacementAlgorithm,
        replacementScope: config.replacementScope
      });

      setSimulationData(response.data);
      setCurrentStepIdx(0);
      setIsRunning(true);
      setIsPaused(false);
    } catch (err) {
      console.error("Simulation failed:", err);
      alert("Simulation Error. Please check backend connectivity.");
    }
  };

  const runAllPolicies = async () => {
    setIsBatchRunning(true);
    const policies = [
      { name: 'equal', policy: 'Equal', scope: 'Local' },
      { name: 'proportional', policy: 'Proportional', scope: 'Local' },
      { name: 'priority', policy: 'Priority', scope: 'Local' },
      { name: 'global', policy: 'Global', scope: 'Global' },
      { name: 'custom', policy: config.allocationPolicy, scope: 'Local' }
    ];

    try {
      const parseRefs = (str: string) => {
        return str.trim().split(/\s+/).map(ref => {
          const [pid, pnum] = ref.split(':');
          return { processId: pid, pageNumber: parseInt(pnum) || 0 };
        });
      };

      const results: Record<string, any> = {};
      const promises = policies.map(p => 
        axios.post('http://localhost:5000/simulate', {
          totalFrames: config.totalFrames,
          processes: config.processes,
          pageReferences: parseRefs(config.referenceString),
          allocationPolicy: p.policy,
          replacementAlgorithm: config.replacementAlgorithm,
          replacementScope: p.scope as any
        }).then(res => {
          results[p.name] = res.data;
        })
      );

      await Promise.all(promises);
      setAllPoliciesResults(results);
      setIsComparingAll(true);
    } catch (err) {
      console.error("Batch simulation failed:", err);
      alert("Error running multi-policy simulation.");
    } finally {
      setIsBatchRunning(false);
    }
  };

  const saveSimulation = () => {
    if (!simulationData) return;
    const name = `${config.replacementAlgorithm} - ${config.allocationPolicy} (${new Date().toLocaleTimeString()})`;
    setSavedSimulations([...savedSimulations, { ...simulationData, configName: name }]);
    alert("Simulation saved for comparison!");
  };

  const compareLastTwo = () => {
    if (savedSimulations.length < 2) {
      alert("Please save at least 2 simulations to compare.");
      return;
    }
    setComparisonPair([savedSimulations[savedSimulations.length - 2], savedSimulations[savedSimulations.length - 1]]);
    setShowComparison(true);
  };

  const handleNextStep = () => {
    if (!simulationData) return;
    if (currentStepIdx < simulationData.steps.length - 1) {
      setCurrentStepIdx(prev => prev + 1);
    } else {
      setIsRunning(false);
    }
  };

  const resetSimulation = () => {
    setIsRunning(false);
    setIsPaused(false);
    setCurrentStepIdx(-1);
    setSimulationData(null);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const exportPDF = () => {
    window.print();
  };

  // Voice Controls
  const { isListening, setIsListening, lastCommand } = useVoiceCommands({
    onStart: startSimulation,
    onPause: () => setIsPaused(true),
    onReset: resetSimulation,
    onNext: handleNextStep,
    onSetAlgorithm: (algo: string) => setConfig({ ...config, replacementAlgorithm: algo as any })
  });

  useEffect(() => {
    if (lastCommand) {
      setRecognizedCommand(lastCommand);
      setTimeout(() => setRecognizedCommand(''), 3000);
    }
  }, [lastCommand]);

  // Auto-advance
  useEffect(() => {
    if (isRunning && !isPaused && currentStepIdx !== -1) {
      timerRef.current = setInterval(() => {
        handleNextStep();
      }, config.speed);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRunning, isPaused, currentStepIdx, config.speed, simulationData]);

  const currentStep = simulationData?.steps[currentStepIdx] || null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-primary-500/30 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 px-8 py-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl no-print">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary-600 rounded-2xl text-white shadow-lg shadow-primary-600/20">
            <Activity size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight leading-none">
              FRAME ALLOC <span className="text-primary-600">PRO</span>
            </h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Advanced OS Simulator</p>
          </div>
        </div>

        <nav className="hidden lg:flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700">
          <button 
            onClick={() => setActiveTab('simulator')}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase transition-all flex items-center gap-2 ${activeTab === 'simulator' ? 'bg-white dark:bg-slate-700 text-primary-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <LayoutPanelLeft size={16} /> Simulator
          </button>
          <button 
            onClick={() => setActiveTab('learning')}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase transition-all flex items-center gap-2 ${activeTab === 'learning' ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <BookOpen size={16} /> Learning Mode
          </button>
        </nav>

        <div className="flex items-center gap-4">
          <button 
            onClick={exportPDF}
            className="p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-primary-600 transition-colors border border-transparent hover:border-primary-500/30"
          >
            <Download size={20} />
          </button>
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:scale-110 active:scale-95 transition-all shadow-sm"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <main className="p-8 max-w-[1800px] mx-auto">
        {activeTab === 'simulator' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Controls */}
            <aside className="lg:col-span-4 no-print h-[calc(100vh-140px)] sticky top-[100px]">
              <ControlPanel 
                config={config}
                onConfigChange={setConfig}
                onStart={startSimulation}
                onCompareAll={runAllPolicies}
                onPause={() => setIsPaused(true)}
                onReset={resetSimulation}
                onNext={handleNextStep}
                isPaused={isPaused}
                isRunning={isRunning}
                isBatchRunning={isBatchRunning}
              />
            </aside>

            {/* Right Column: Visualization & Stats */}
            <div className="lg:col-span-8 space-y-8 print:col-span-12">
              <MemoryGrid 
                frames={currentStep?.frameTable || {}}
                totalFrames={config.totalFrames}
                activeProcessId={currentStep?.processId || null}
                faultFrameIndex={currentStep && !currentStep.isHit ? currentStep.targetFrameIndex : null} 
                hitFrameIndex={currentStep && currentStep.isHit ? currentStep.targetFrameIndex : null} 
                partitions={currentStep?.partitions}
              />

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                <div className="md:col-span-7">
                  <ExplanationPanel 
                    explanation={currentStep?.explanation || ""}
                    step={currentStepIdx + 1}
                    isVoiceEnabled={isVoiceEnabled}
                    onToggleVoice={() => setIsVoiceEnabled(!isVoiceEnabled)}
                  />
                </div>
                <div className="md:col-span-5">
                  <div className="glass-card p-6 h-full flex flex-col">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Per-Process Performance</h3>
                    <div className="space-y-4">
                      {config.processes.map(p => {
                        const faults = currentStep?.faultsPerProcess?.[p.id] || 0;
                        const hits = currentStep?.hitsPerProcess?.[p.id] || 0;
                        return (
                          <div key={p.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-between border border-slate-100 dark:border-slate-700/50">
                            <span className="text-xs font-black text-slate-500">{p.id} ({p.name})</span>
                            <div className="flex gap-3 text-[10px] font-bold">
                              <span className="text-emerald-500">Hits: {hits}</span>
                              <span className="text-rose-500">Faults: {faults}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Metrics Section */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
                <div className="glass-card p-6 flex items-center gap-4">
                  <div className="p-3 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-2xl"><Brain size={24} /></div>
                  <div>
                    <p className="text-[10px] uppercase font-black text-slate-400 tracking-wider mb-1">Page Faults</p>
                    <p className="text-3xl font-black">{simulationData ? simulationData.pageFaults : 0}</p>
                  </div>
                </div>
                <div className="glass-card p-6 flex items-center gap-4">
                  <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-2xl"><BarChart3 size={24} /></div>
                  <div>
                    <p className="text-[10px] uppercase font-black text-slate-400 tracking-wider mb-1">Hit Ratio</p>
                    <p className="text-3xl font-black">{simulationData ? (simulationData.hitRatio * 100).toFixed(1) : 0}%</p>
                  </div>
                </div>
                <div className="glass-card p-6 flex flex-col justify-center">
                  <div className="flex justify-between items-end mb-3">
                    <p className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Progress</p>
                    <span className="text-xs font-black text-primary-600">{simulationData ? Math.round(((currentStepIdx + 1) / simulationData.steps.length) * 100) : 0}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
                    <div 
                      className="h-full bg-primary-600 rounded-full transition-all duration-500 shadow-[0_0_15px_rgba(37,99,235,0.4)]"
                      style={{ width: `${simulationData ? ((currentStepIdx + 1) / simulationData.steps.length) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <button 
                    onClick={saveSimulation}
                    disabled={!simulationData || isRunning}
                    className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl flex items-center justify-center gap-2 text-[10px] font-black uppercase hover:bg-slate-50 transition-all disabled:opacity-50"
                  >
                    <Save size={16} /> Save Result
                  </button>
                  <button 
                    onClick={compareLastTwo}
                    disabled={savedSimulations.length < 2}
                    className="flex-1 bg-primary-600 text-white rounded-2xl flex items-center justify-center gap-2 text-[10px] font-black uppercase hover:bg-primary-700 transition-all disabled:opacity-50"
                  >
                    <ArrowRightLeft size={16} /> Compare (2)
                  </button>
                </div>
              </div>

              {showComparison && comparisonPair && (
                <ComparisonView 
                  result1={comparisonPair[0]} 
                  result2={comparisonPair[1]} 
                  onClose={() => setShowComparison(false)} 
                />
              )}

              {isComparingAll && (
                <MultiPolicyComparison 
                  results={allPoliciesResults}
                  onClose={() => setIsComparingAll(false)}
                  onSelectPolicy={(key) => {
                    const data = allPoliciesResults[key];
                    setSimulationData(data);
                    setCurrentStepIdx(data.steps.length - 1); // Jump to end of that policy result
                    setIsComparingAll(false);
                    // Update config to match the selected policy if it's one of the standard ones
                    const policyMap: Record<string, string> = { 'equal': 'Equal', 'proportional': 'Proportional', 'priority': 'Priority', 'global': 'Global' };
                    if (policyMap[key]) {
                      setConfig(prev => ({ 
                        ...prev, 
                        allocationPolicy: policyMap[key], 
                        replacementScope: key === 'global' ? 'Global' : 'Local' 
                      }));
                    }
                  }}
                />
              )}

              <AnalyticsDashboard 
                steps={simulationData?.steps || []} 
                currentStepIdx={currentStepIdx} 
              />
            </div>
          </div>
        ) : (
          <LearningMode />
        )}
      </main>

      {/* Floating Status (Voice) */}
      <div className={`fixed bottom-8 right-8 z-50 no-print transition-all duration-500 ${recognizedCommand ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>
        <div className="bg-primary-600 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border-2 border-white/20 backdrop-blur-md">
          <MessageSquare size={18} className="animate-pulse" />
          <span className="text-xs font-black uppercase tracking-widest">{recognizedCommand}</span>
        </div>
      </div>

      <footer className="p-12 border-t border-slate-200 dark:border-slate-800 text-center space-y-4 no-print">
        <div className="flex justify-center items-center gap-4 text-slate-400">
          <Activity size={20} />
          <p className="text-sm font-black uppercase tracking-[0.2em]">Frame Allocation Policy Simulator</p>
          <Activity size={20} />
        </div>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Built for Academic Excellence & Practical Learning</p>
      </footer>
    </div>
  );
}

export default App;
