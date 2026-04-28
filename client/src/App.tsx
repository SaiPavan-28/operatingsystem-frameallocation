import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ControlPanel from './components/ControlPanel';
import MemoryGrid from './components/MemoryGrid';
import ExplanationPanel from './components/ExplanationPanel';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import { useVoiceCommands } from './hooks/useVoiceCommands';
import { Activity, Brain, BarChart3, Moon, Sun, MessageSquare, Mic } from 'lucide-react';

// types removed for brevity or integrated into state

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [config, setConfig] = useState({
    totalFrames: 20,
    algorithm: 'Equal',
    referenceString: 'P1:1 P1:2 P2:1 P1:3 P2:2 P3:1 P1:2 P2:3 P3:2',
    speed: 1000
  });

  const [simulationData, setSimulationData] = useState<any>(null);
  const [currentStepIdx, setCurrentStepIdx] = useState(-1);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [recognizedCommand, setRecognizedCommand] = useState('');

  const timerRef = useRef<any>(null);

  // Parse reference string into backend format
  const parseRefString = (str: string) => {
    return str.trim().split(/\s+/).map(ref => {
      const [pid, pnum] = ref.split(':');
      return { processId: pid, pageNumber: parseInt(pnum) };
    });
  };

  const startSimulation = async () => {
    if (isPaused) {
      setIsPaused(false);
      return;
    }

    try {
      const refs = parseRefString(config.referenceString);
      const uniquePids = Array.from(new Set(refs.map(r => r.processId)));
      const processes = uniquePids.map(id => ({ 
        id, 
        name: id, 
        size: Math.floor(Math.random() * 50) + 10, 
        priority: Math.floor(Math.random() * 5) + 1 
      }));

      const response = await axios.post('http://localhost:5000/simulate', {
        totalFrames: config.totalFrames,
        processes,
        pageReferences: refs,
        algorithm: config.algorithm
      });

      setSimulationData(response.data);
      setCurrentStepIdx(0);
      setIsRunning(true);
      setIsPaused(false);
    } catch (err) {
      console.error("Simulation failed:", err);
      alert("Failed to start simulation. Check if backend is running.");
    }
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

  const { isListening, setIsListening, lastCommand } = useVoiceCommands({
    onStart: startSimulation,
    onPause: () => setIsPaused(true),
    onReset: resetSimulation,
    onNext: handleNextStep,
    onSetAlgorithm: (algo: string) => setConfig({ ...config, algorithm: algo })
  });

  useEffect(() => {
    if (lastCommand) {
      setRecognizedCommand(lastCommand);
      setTimeout(() => setRecognizedCommand(''), 3000);
    }
  }, [lastCommand]);

  // Auto-advance loop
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

  // Text to Speech
  useEffect(() => {
    if (isVoiceEnabled && currentStepIdx !== -1 && simulationData) {
      const step = simulationData.steps[currentStepIdx];
      const utterance = new SpeechSynthesisUtterance(step.explanation);
      utterance.rate = 1.2;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  }, [currentStepIdx, isVoiceEnabled, simulationData]);

  const currentStep = simulationData?.steps[currentStepIdx] || null;

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isDarkMode ? 'dark bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      {/* Header */}
      <header className="px-8 py-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 glass-card !rounded-none !border-x-0 !border-t-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-600 rounded-lg text-white">
            <Activity size={24} />
          </div>
          <h1 className="text-2xl font-black font-primary tracking-tight">
            FRAME ALLOC <span className="text-primary-600">POLICY</span> SIM
          </h1>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-2 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 transition-all">
            <MessageSquare size={16} className={recognizedCommand ? 'text-primary-500 animate-pulse' : 'text-slate-400'} />
            <span className="text-xs font-bold text-slate-500">{recognizedCommand || "Voice Ready"}</span>
          </div>
          
          <button 
            onClick={() => setIsListening(!isListening)}
            className={`p-2 rounded-xl transition-all ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'}`}
          >
            <Mic size={20} />
          </button>

          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:scale-110 transition-transform"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <main className="p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-[1600px] mx-auto">
        {/* Left Side: Controls & Explanation */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          <ControlPanel 
            config={config}
            onConfigChange={setConfig}
            onStart={startSimulation}
            onPause={() => setIsPaused(true)}
            onReset={resetSimulation}
            onNext={handleNextStep}
            isPaused={isPaused}
            isRunning={isRunning}
          />
          <ExplanationPanel 
            explanation={currentStep?.explanation || ""}
            step={currentStepIdx + 1}
            isVoiceEnabled={isVoiceEnabled}
            onToggleVoice={() => setIsVoiceEnabled(!isVoiceEnabled)}
          />
        </div>

        {/* Right Side: Grid & Analytics */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          {/* Main Visualization */}
          <MemoryGrid 
            frames={currentStep?.frameTable || {}}
            totalFrames={config.totalFrames}
            activeProcessId={currentStep?.processId || null}
            faultFrameIndex={currentStep && !currentStep.isHit ? Object.keys(currentStep.frameTable).length - 1 : null} // Simplified for now
            hitFrameIndex={null} // TODO: Track actual frame index for hit/fault
          />

          {/* Stats Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="glass-card p-4 flex items-center gap-4">
              <div className="p-3 bg-amber-100 text-amber-600 rounded-xl"><Brain size={24} /></div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Page Faults</p>
                <p className="text-xl font-black">{simulationData ? simulationData.pageFaults : 0}</p>
              </div>
            </div>
            <div className="glass-card p-4 flex items-center gap-4">
              <div className="p-3 bg-green-100 text-green-600 rounded-xl"><BarChart3 size={24} /></div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Hit Ratio</p>
                <p className="text-xl font-black">{simulationData ? (simulationData.hitRatio * 100).toFixed(1) : 0}%</p>
              </div>
            </div>
            <div className="glass-card p-4 md:col-span-2">
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-2">Progress</p>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary-600 transition-all duration-300"
                  style={{ width: `${simulationData ? ((currentStepIdx + 1) / simulationData.steps.length) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Analytics Section */}
          <AnalyticsDashboard 
            steps={simulationData?.steps || []} 
            currentStepIdx={currentStepIdx} 
          />
        </div>
      </main>
    </div>
  );
}

export default App;
