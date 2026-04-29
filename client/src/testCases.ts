export const SAMPLE_TEST_CASES = [
  {
    name: "Standard Mix",
    totalFrames: 10,
    allocationPolicy: 'Equal',
    replacementAlgorithm: 'FIFO',
    replacementScope: 'Local',
    processes: [
      { id: 'P1', name: 'UI', size: 20, priority: 1 },
      { id: 'P2', name: 'Worker', size: 50, priority: 3 },
    ],
    referenceString: 'P1:1 P2:1 P1:2 P2:2 P1:1 P2:3 P1:3 P2:1 P1:4 P2:4'
  },
  {
    name: "Heavy Priority",
    totalFrames: 15,
    allocationPolicy: 'Priority',
    replacementAlgorithm: 'LRU',
    replacementScope: 'Local',
    processes: [
      { id: 'P1', name: 'System', size: 30, priority: 10 },
      { id: 'P2', name: 'User App', size: 80, priority: 1 },
    ],
    referenceString: 'P1:1 P1:2 P1:3 P2:1 P1:1 P2:2 P1:2 P2:3 P1:4 P2:1'
  },
  {
    name: "Thrashing Test",
    totalFrames: 5,
    allocationPolicy: 'Equal',
    replacementAlgorithm: 'FIFO',
    replacementScope: 'Global',
    processes: [
      { id: 'P1', name: 'P1', size: 10, priority: 1 },
      { id: 'P2', name: 'P2', size: 10, priority: 1 },
      { id: 'P3', name: 'P3', size: 10, priority: 1 },
    ],
    referenceString: 'P1:1 P2:1 P3:1 P1:2 P2:2 P3:2 P1:3 P2:3 P3:3'
  },
  {
    name: "Strict Proportional",
    totalFrames: 12,
    allocationPolicy: 'Proportional',
    replacementAlgorithm: 'FIFO',
    replacementScope: 'Local',
    processes: [
      { id: 'P1', name: 'Browser', size: 20, priority: 2 },
      { id: 'P2', name: 'Database', size: 50, priority: 5 },
      { id: 'P3', name: 'Music', size: 10, priority: 1 },
    ],
    referenceString: 'P1:1 P2:1 P1:2 P3:1 P2:2 P1:1 P3:2 P2:1 P1:3 P3:1'
  }
];
