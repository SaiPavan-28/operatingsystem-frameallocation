import type { AllocationResult, Process } from './algorithms';

export interface SimulationStep {
  step: number;
  processId: string;
  pageNumber: number;
  isHit: boolean;
  replacedPage: number | undefined;
  explanation: string;
  frameTable: Record<number, { processId: string; pageNumber: number }>;
}

export interface SimulationResult {
  steps: SimulationStep[];
  pageFaults: number;
  hits: number;
  hitRatio: number;
}

/**
 * Runs a simulation based on allocation and page references.
 * For simplicity, we use FIFO for page replacement within the allocated frames for a process.
 */
export const runSimulation = (
  totalFrames: number,
  processes: Process[],
  allocation: AllocationResult[],
  pageReferences: { processId: string; pageNumber: number }[]
): SimulationResult => {
  const steps: SimulationStep[] = [];
  let pageFaults = 0;
  let hits = 0;

  // Frame table tracking: frameIndex -> { processId, pageNumber }
  const frameTable: Record<number, { processId: string; pageNumber: number }> = {};
  
  // Track frames assigned to each process
  const processFrames: Record<string, number[]> = {};
  let currentFrameIndex = 0;
  
  allocation.forEach(alloc => {
    processFrames[alloc.processId] = [];
    for (let i = 0; i < alloc.framesAllocated; i++) {
      processFrames[alloc.processId]!.push(currentFrameIndex++);
    }
  });

  // Track memory per process for replacement (FIFO queues)
  const processMemory: Record<string, number[]> = {};
  processes.forEach(p => processMemory[p.id] = []);

  pageReferences.forEach((ref, index) => {
    const { processId, pageNumber } = ref;
    const process = processes.find(p => p.id === processId);
    if (!process) return;

    const frames = processFrames[processId]!;
    const memory = processMemory[processId]!;
    
    // Check if page is already in memory for this process
    const existingFrameIndex = frames.find(f => frameTable[f]?.pageNumber === pageNumber);
    const isHit = existingFrameIndex !== undefined;

    let replacedPage: number | undefined;
    let explanation = '';

    if (isHit) {
      hits++;
      explanation = `Process ${process.name} requests page ${pageNumber}. HIT: Page is already in memory.`;
    } else {
      pageFaults++;
      
      if (memory.length < frames.length) {
        // Find first empty frame for this process
        const emptyFrame = frames.find(f => frameTable[f] === undefined);
        if (emptyFrame !== undefined) {
          frameTable[emptyFrame] = { processId, pageNumber };
          memory.push(pageNumber);
          explanation = `Process ${process.name} requests page ${pageNumber}. PAGE FAULT: Page loaded into empty frame ${emptyFrame}.`;
        }
      } else {
        // Replace using FIFO
        const pageToReplace = memory.shift()!;
        replacedPage = pageToReplace;
        const frameToUpdate = frames.find(f => frameTable[f]?.pageNumber === pageToReplace)!;
        
        frameTable[frameToUpdate] = { processId, pageNumber };
        memory.push(pageNumber);
        explanation = `Process ${process.name} requests page ${pageNumber}. PAGE FAULT: Page ${pageToReplace} replaced by ${pageNumber} in frame ${frameToUpdate} (FIFO).`;
      }
    }

    steps.push({
      step: index + 1,
      processId,
      pageNumber,
      isHit,
      replacedPage,
      explanation,
      frameTable: JSON.parse(JSON.stringify(frameTable)), // Deep copy of state
    });
  });

  return {
    steps,
    pageFaults,
    hits,
    hitRatio: hits / (hits + pageFaults) || 0,
  };
};
