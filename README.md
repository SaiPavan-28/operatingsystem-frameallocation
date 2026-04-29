# Frame Allocation Policy Simulator PRO 🚀

A modern, interactive, and comprehensive simulator for Operating Systems (OS) memory management concepts. Designed to help students and educators visualize and understand **Frame Allocation Policies** and **Page Replacement Algorithms**.

## 🎯 Features

### 1. Advanced Simulation Engine
- **Allocation Policies**: Equal, Proportional, Priority, and Dynamic (Working Set).
- **Replacement Algorithms**: FIFO (First-In-First-Out), LRU (Least Recently Used), and Optimal.
- **Replacement Scopes**: Local (per-process) vs Global (system-wide).

### 2. Interactive Visualization
- **Memory Grid**: Real-time visualization of physical memory frames with color-coded processes.
- **Step-by-Step Execution**: Pause, resume, and step through the simulation with detailed explanations for every action.
- **Performance Analytics**: Live charts showing cumulative page faults and memory utilization.

### 3. Educational Context
- **Learning Mode**: Dedicated theory section covering Paging, Allocation, Replacement, and Metrics.
- **Dynamic Insights**: Contextual tips and explanations based on current simulation state.
- **Comparison Tool**: Compare two different simulation results side-by-side to analyze trade-offs.

### 4. Professional Tools
- **PDF Export**: Generate a clean, print-ready report of your simulation results.
- **Sample Test Cases**: Quickly load pre-configured scenarios (e.g., Thrashing, Heavy Priority).
- **Dark/Light Mode**: Fully responsive theme for comfortable long-term study sessions.

## 🛠️ Tech Stack
- **Frontend**: React.js, Tailwind CSS v4, Lucide Icons, Framer Motion, Chart.js.
- **Backend**: Node.js, Express, TypeScript.

## 🚦 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository** (or extract the zip).
2. **Install Server Dependencies**:
   ```bash
   cd server
   npm install
   ```
3. **Install Client Dependencies**:
   ```bash
   cd ../client
   npm install
   ```

### Running the Application

1. **Start the Backend Server**:
   ```bash
   cd server
   npm run dev
   ```
   *Server will run on http://localhost:5000*

2. **Start the Frontend Client**:
   ```bash
   cd ../client
   npm run dev
   ```
   *Application will open on http://localhost:5173*

## 🧪 Sample Test Case
To see the simulator in action:
1. Open the "Load Sample" dropdown in the Simulator Settings.
2. Select "Thrashing Test".
3. Press "Start Simulation".
4. Observe how the high page fault rate affects the performance metrics!

---
*Created as a Complete Body Project (CBP) for Operating Systems studies.*
