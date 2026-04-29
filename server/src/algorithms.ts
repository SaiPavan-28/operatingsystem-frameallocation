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
 * If remainder exists -> Assign extra frames to processes in order (P1 -> P2 -> ...)
 */
export const equalAllocation = (totalFrames: number, processes: Process[]): AllocationResult[] => {
  const framesPerProcess = Math.floor(totalFrames / processes.length);
  const results = processes.map(p => ({
    processId: p.id,
    framesAllocated: framesPerProcess
  }));
  
  let leftover = totalFrames % processes.length;
  for (let i = 0; i < leftover; i++) {
    results[i].framesAllocated += 1;
  }
  
  return results;
};

/**
 * Proportional Allocation: Frames distributed based on process size.
 * Step 1: frames_i = (size_i / total_size) * total_frames
 * Step 2: Take FLOOR of each allocation
 * Step 3: Distribute remaining frames based on highest fractional value first.
 * Tie -> larger size OR higher priority.
 */
export const proportionalAllocation = (totalFrames: number, processes: Process[]): AllocationResult[] => {
  const totalSize = processes.reduce((acc, p) => acc + p.size, 0);
  if (totalSize === 0) return processes.map(p => ({ processId: p.id, framesAllocated: 0 }));

  let totalAllocated = 0;
  const fractions = processes.map(p => {
    const floatVal = (p.size / totalSize) * totalFrames;
    const floored = Math.floor(floatVal);
    totalAllocated += floored;
    return {
      processId: p.id,
      floored,
      remainder: floatVal - floored,
      size: p.size,
      priority: p.priority
    };
  });

  const results = fractions.map(f => ({
    processId: f.processId,
    framesAllocated: f.floored
  }));

  // Distribute leftover frames
  let leftover = totalFrames - totalAllocated;
  if (leftover > 0) {
    const sortedForLeftover = [...fractions].sort((a, b) => {
      if (Math.abs(b.remainder - a.remainder) > 0.000001) return b.remainder - a.remainder;
      if (b.size !== a.size) return b.size - a.size; // Tie-break 1: larger size
      return b.priority - a.priority; // Tie-break 2: higher priority
    });

    for (let i = 0; i < leftover; i++) {
      const target = sortedForLeftover[i % sortedForLeftover.length];
      const resultIdx = results.findIndex(r => r.processId === target.processId);
      results[resultIdx].framesAllocated += 1;
    }
  }

  return results;
};

/**
 * Priority-based Allocation: Same logic as proportional but based on priority weights.
 */
export const priorityAllocation = (totalFrames: number, processes: Process[]): AllocationResult[] => {
  const totalPriority = processes.reduce((acc, p) => acc + p.priority, 0);
  if (totalPriority === 0) return processes.map(p => ({ processId: p.id, framesAllocated: 0 }));

  let totalAllocated = 0;
  const fractions = processes.map(p => {
    const floatVal = (p.priority / totalPriority) * totalFrames;
    const floored = Math.floor(floatVal);
    totalAllocated += floored;
    return {
      processId: p.id,
      floored,
      remainder: floatVal - floored,
      size: p.size,
      priority: p.priority
    };
  });

  const results = fractions.map(f => ({
    processId: f.processId,
    framesAllocated: f.floored
  }));

  let leftover = totalFrames - totalAllocated;
  if (leftover > 0) {
    const sortedForLeftover = [...fractions].sort((a, b) => {
      if (Math.abs(b.remainder - a.remainder) > 0.000001) return b.remainder - a.remainder;
      if (b.priority !== a.priority) return b.priority - a.priority; // Tie-break 1: higher priority
      return b.size - a.size; // Tie-break 2: larger size
    });

    for (let i = 0; i < leftover; i++) {
      const target = sortedForLeftover[i % sortedForLeftover.length];
      const resultIdx = results.findIndex(r => r.processId === target.processId);
      results[resultIdx].framesAllocated += 1;
    }
  }

  return results;
};

/**
 * Global Allocation View: Any process can use any frame.
 * Effectively returns 0 allocation for all as they all share the same pool.
 */
export const globalAllocation = (totalFrames: number, processes: Process[]): AllocationResult[] => {
  return processes.map(p => ({
    processId: p.id,
    framesAllocated: 0 // Handled by global replacement scope
  }));
};
