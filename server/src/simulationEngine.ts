import type { AllocationResult, Process } from './algorithms';

export interface SimulationStep {
  step: number;
  processId: string;
  pageNumber: number;
  isHit: boolean;
  replacedPage: number | undefined;
  explanation: string;
  frameTable: Record<number, { processId: string; pageNumber: number }>;
  targetFrameIndex?: number;
  partitions?: Record<string, { start: number; end: number }>;
  faultsPerProcess?: Record<string, number>;
  hitsPerProcess?: Record<string, number>;
}

export interface SimulationResult {
  steps: SimulationStep[];
  pageFaults: number;
  hits: number;
  hitRatio: number;
  perProcessStats: Record<string, { faults: number; hits: number }>;
}

export type ReplacementAlgorithm = 'FIFO' | 'LRU' | 'Optimal';
export type ReplacementScope = 'Local' | 'Global';

/**
 * Runs a simulation based on allocation, page references, algorithm and scope.
 */
export const runSimulation = (
  totalFrames: number,
  processes: Process[],
  initialAllocation: AllocationResult[],
  pageReferences: { processId: string; pageNumber: number }[],
  replacementAlgorithm: ReplacementAlgorithm = 'FIFO',
  replacementScope: ReplacementScope = 'Local'
): SimulationResult => {
  const steps: SimulationStep[] = [];
  let pageFaults = 0;
  let hits = 0;

  const perProcessStats: Record<string, { faults: number; hits: number }> = {};
  processes.forEach(p => {
    if (p.size <= 0 || p.priority <= 0) throw new Error(`Invalid process configuration for ${p.id}`);
    perProcessStats[p.id] = { faults: 0, hits: 0 };
  });

  // Frame table tracking: frameIndex -> { processId, pageNumber }
  const frameTable: Record<number, { processId: string; pageNumber: number }> = {};
  
  // Track frames assigned to each process
  const processFrames: Record<string, number[]> = {};
  const partitions: Record<string, { start: number; end: number }> = {};
  let currentFrameIndex = 0;
  
  if (replacementScope === 'Local') {
    initialAllocation.forEach(alloc => {
      const start = currentFrameIndex;
      processFrames[alloc.processId] = [];
      for (let i = 0; i < alloc.framesAllocated; i++) {
        processFrames[alloc.processId]!.push(currentFrameIndex++);
      }
      if (alloc.framesAllocated > 0) {
        partitions[alloc.processId] = { start, end: currentFrameIndex - 1 };
      }
    });
  }

  // Tracking for replacement algorithms (Deterministic using counters)
  const lastAccess: Record<number, number> = {};
  const arrivalTime: Record<number, number> = {};
  let timeCounter = 0;

  pageReferences.forEach((ref, index) => {
    const { processId, pageNumber } = ref;
    const process = processes.find(p => p.id === processId);
    if (!process) return;

    timeCounter++;

    // Search frames based on scope
    const searchFrames = replacementScope === 'Local' 
      ? processFrames[processId]! 
      : Array.from({ length: totalFrames }, (_, i) => i);

    const foundFrameIndex = searchFrames.find(f => 
      frameTable[f] && 
      frameTable[f].processId === processId && 
      frameTable[f].pageNumber === pageNumber
    );

    const isHit = foundFrameIndex !== undefined;
    let replacedPage: number | undefined;
    let explanation = '';

    let targetFrameIndex: number | undefined;

    if (isHit) {
      hits++;
      perProcessStats[processId].hits++;
      targetFrameIndex = foundFrameIndex;
      lastAccess[foundFrameIndex!] = timeCounter;
      explanation = `[HIT] Process ${processId} found page ${pageNumber} in its assigned partition at frame ${foundFrameIndex}.`;
    } else {
      pageFaults++;
      perProcessStats[processId].faults++;
      
      const emptyFrame = searchFrames.find(f => frameTable[f] === undefined);

      if (emptyFrame !== undefined) {
        targetFrameIndex = emptyFrame;
        explanation = `[FAULT] Process ${processId} page ${pageNumber} not in memory. Using free frame ${targetFrameIndex} within its partition.`;
      } else {
        // Replacement ONLY within searchFrames
        if (replacementAlgorithm === 'FIFO') {
          let minTime = Infinity;
          searchFrames.forEach(f => {
            if (arrivalTime[f] < minTime) {
              minTime = arrivalTime[f];
              targetFrameIndex = f;
            }
          });
          explanation = `[FAULT] Partition full for ${processId}. Replacing page ${frameTable[targetFrameIndex!].pageNumber} with ${pageNumber} in frame ${targetFrameIndex} using FIFO.`;
        } 
        else if (replacementAlgorithm === 'LRU') {
          let minTime = Infinity;
          searchFrames.forEach(f => {
            if (lastAccess[f] < minTime) {
              minTime = lastAccess[f];
              targetFrameIndex = f;
            }
          });
          explanation = `[FAULT] Partition full for ${processId}. Replacing page ${frameTable[targetFrameIndex!].pageNumber} with ${pageNumber} in frame ${targetFrameIndex} using LRU.`;
        }
        else if (replacementAlgorithm === 'Optimal') {
          let farthestUse = -1;
          searchFrames.forEach(f => {
            const currentFramePage = frameTable[f];
            let nextUse = Infinity;
            for (let i = index + 1; i < pageReferences.length; i++) {
              if (pageReferences[i].processId === currentFramePage.processId && 
                  pageReferences[i].pageNumber === currentFramePage.pageNumber) {
                nextUse = i;
                break;
              }
            }
            if (nextUse > farthestUse) {
              farthestUse = nextUse;
              targetFrameIndex = f;
            }
          });
          explanation = `[FAULT] Partition full for ${processId}. Replacing page ${frameTable[targetFrameIndex!].pageNumber} with ${pageNumber} using Optimal algorithm.`;
        }
        
        if (targetFrameIndex !== undefined) {
          replacedPage = frameTable[targetFrameIndex].pageNumber;
        }
      }

      if (targetFrameIndex !== undefined) {
        frameTable[targetFrameIndex] = { processId, pageNumber };
        arrivalTime[targetFrameIndex] = timeCounter;
        lastAccess[targetFrameIndex] = timeCounter;
      }
    }

    steps.push({
      step: index + 1,
      processId,
      pageNumber,
      isHit,
      replacedPage,
      explanation,
      frameTable: JSON.parse(JSON.stringify(frameTable)),
      targetFrameIndex,
      partitions: replacementScope === 'Local' ? { ...partitions } : undefined,
      faultsPerProcess: Object.fromEntries(Object.entries(perProcessStats).map(([id, s]) => [id, s.faults])),
      hitsPerProcess: Object.fromEntries(Object.entries(perProcessStats).map(([id, s]) => [id, s.hits])),
    });
  });

  return {
    steps,
    pageFaults,
    hits,
    hitRatio: hits / (hits + pageFaults) || 0,
    perProcessStats
  };
};

