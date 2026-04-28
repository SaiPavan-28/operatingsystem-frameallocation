export interface Process {
  id: string;
  name: string;
  size: number;
  priority: number;
}

export interface AllocationResult {
  processId: string;
  framesAllocated: number;
}

/**
 * Equal Allocation: Each process gets an equal number of frames.
 */
export const equalAllocation = (totalFrames: number, processes: Process[]): AllocationResult[] => {
  const framesPerProcess = Math.floor(totalFrames / processes.length);
  const results = processes.map(p => ({
    processId: p.id,
    framesAllocated: framesPerProcess
  }));
  
  // Distribute leftover frames to first processes
  let leftover = totalFrames % processes.length;
  for (let i = 0; i < leftover; i++) {
    results[i].framesAllocated += 1;
  }
  
  return results;
};

/**
 * Proportional Allocation: Frames distributed based on process size.
 */
export const proportionalAllocation = (totalFrames: number, processes: Process[]): AllocationResult[] => {
  const totalSize = processes.reduce((acc, p) => acc + p.size, 0);
  let totalAllocated = 0;
  
  const results = processes.map(p => {
    const allocated = Math.floor((p.size / totalSize) * totalFrames);
    totalAllocated += allocated;
    return {
      processId: p.id,
      framesAllocated: allocated
    };
  });
  
  // Distribute leftover frames (due to floor) to processes with the largest remainder
  let leftover = totalFrames - totalAllocated;
  const sortedByRemainder = processes
    .map((p, i) => ({ 
      index: i, 
      remainder: ((p.size / totalSize) * totalFrames) % 1 
    }))
    .sort((a, b) => b.remainder - a.remainder);
    
  for (let i = 0; i < leftover; i++) {
    results[sortedByRemainder[i].index].framesAllocated += 1;
  }
  
  return results;
};

/**
 * Priority-based Allocation: Frames distributed based on process priority.
 * Assuming higher priority value = higher importance.
 */
export const priorityAllocation = (totalFrames: number, processes: Process[]): AllocationResult[] => {
  const totalPriority = processes.reduce((acc, p) => acc + p.priority, 0);
  let totalAllocated = 0;
  
  const results = processes.map(p => {
    const allocated = Math.floor((p.priority / totalPriority) * totalFrames);
    totalAllocated += allocated;
    return {
      processId: p.id,
      framesAllocated: allocated
    };
  });
  
  let leftover = totalFrames - totalAllocated;
  const sortedByRemainder = processes
    .map((p, i) => ({ 
      index: i, 
      remainder: ((p.priority / totalPriority) * totalFrames) % 1 
    }))
    .sort((a, b) => b.remainder - a.remainder);
    
  for (let i = 0; i < leftover; i++) {
    results[sortedByRemainder[i].index].framesAllocated += 1;
  }
  
  return results;
};

/**
 * Dynamic / Working Set: Simplified version where frames are adjusted based on working set size (WSS).
 * WSS is the number of distinct pages referenced in the most recent 'window' of time.
 */
export const workingSetAllocation = (
  totalFrames: number, 
  processes: Process[], 
  pageReferences: { processId: string; pageNumber: number }[],
  windowSize: number = 10
): AllocationResult[] => {
  // Calculate WSS for each process based on the most recent references
  const wssMap: Record<string, Set<number>> = {};
  processes.forEach(p => wssMap[p.id] = new Set());
  
  const recentRefs = pageReferences.slice(-windowSize);
  recentRefs.forEach(ref => {
    if (wssMap[ref.processId]) {
      wssMap[ref.processId].add(ref.pageNumber);
    }
  });
  
  const totalWss = Object.values(wssMap).reduce((acc, set) => acc + (set.size || 1), 0); // At least 1 frame per process
  
  let totalAllocated = 0;
  const results = processes.map(p => {
    const wss = Math.max(1, wssMap[p.id].size);
    const allocated = Math.floor((wss / totalWss) * totalFrames);
    totalAllocated += allocated;
    return {
      processId: p.id,
      framesAllocated: allocated
    };
  });
  
  // Leftover distribution
  let leftover = totalFrames - totalAllocated;
  if (leftover > 0) {
    // Give leftover to processes with largest WSS
    const sortedByWss = processes
      .map((p, i) => ({ index: i, wss: Math.max(1, wssMap[p.id].size) }))
      .sort((a, b) => b.wss - a.wss);
      
    for (let i = 0; i < leftover; i++) {
      results[sortedByWss[i % processes.length].index].framesAllocated += 1;
    }
  }
  
  return results;
};
