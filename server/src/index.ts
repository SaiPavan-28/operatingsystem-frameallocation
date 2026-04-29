import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { equalAllocation, proportionalAllocation, priorityAllocation, globalAllocation } from './algorithms';
import { runSimulation } from './simulationEngine';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Frame Allocation Simulator API is running' });
});

app.post('/simulate', (req, res) => {
  const { 
    totalFrames, 
    processes, 
    pageReferences, 
    allocationPolicy, 
    replacementAlgorithm, 
    replacementScope 
  } = req.body;

  let allocation;
  let actualScope = replacementScope;

  switch (allocationPolicy) {
    case 'Equal':
      allocation = equalAllocation(totalFrames, processes);
      break;
    case 'Proportional':
      allocation = proportionalAllocation(totalFrames, processes);
      break;
    case 'Priority':
      allocation = priorityAllocation(totalFrames, processes);
      break;
    case 'Global':
      allocation = globalAllocation(totalFrames, processes);
      actualScope = 'Global';
      break;
    default:
      allocation = equalAllocation(totalFrames, processes);
  }

  const result = runSimulation(
    totalFrames, 
    processes, 
    allocation, 
    pageReferences, 
    replacementAlgorithm, 
    actualScope
  );
  
  res.json({
    allocation,
    ...result
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
