# OS Scheduling Algorithm Simulator 📊

An interactive, educational CPU scheduling algorithm simulator built with **React**, **TypeScript**, **Vite**, and **D3.js**. Visualize, compare, and analyze **11 different scheduling algorithms** with smooth animations, detailed metrics, and an intuitive dashboard.

> **Author:** Dev Gaglani  
> **College:** Sardar Patel Institute of Technology (SPIT)  
> **Course:** Operating Systems

---

## ✨ Features

### 🧠 11 Scheduling Algorithms

| Category | Algorithms |
|---|---|
| **Non-Preemptive** | FCFS, SJF, LJF, Priority, HRRN |
| **Preemptive** | Round Robin, SRTF, LRJF, Priority Preemptive |
| **Advanced** | Multilevel Queue (MLQ), Multilevel Feedback Queue (MLFQ) |

### 🎬 Interactive Timeline Player
- Play / Pause / Stop / Step-by-step execution  
- Speed control — 0.5×, 1×, 2×, 4×  
- Seek to any point in the timeline  
- Live ready / running / I/O queue visualization during playback  

### 📊 Comprehensive Visualization
- Animated Gantt charts with event tracking  
- Color-coded process tracking across queues  
- Side-by-side algorithm comparison  

### 📈 Detailed Metrics
- **Per-process:** Completion Time, Turnaround Time, Waiting Time, Response Time  
- **Aggregate:** Avg TAT / WT / RT, CPU Utilization, Throughput  
- Context switch tracking & statistical analysis  

### 💾 Data Management
- Manual process input via intuitive forms  
- CSV import / export for process lists  
- Save & restore simulations to `localStorage`  
- Random process generator for quick testing  

### 📑 Export & Reporting
- PDF export with Gantt chart + metrics  
- CSV export of results  
- Print-friendly static views  

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** ≥ 16  
- **npm**

### Installation

```bash
git clone https://github.com/Quantum-Coded/os-scheduling-simulator.git
cd os-scheduling-simulator/scheduler_simulator

npm install
```

### Development

```bash
npm run dev
# Opens at http://localhost:5173
```

### Production Build

```bash
npm run build
npm run preview
```

---

## 🗂️ Project Structure

```
scheduler_simulator/
├── src/
│   ├── algorithms/       # All 11 scheduling algorithm implementations
│   ├── components/       # Reusable React components (Gantt, Queue, Forms…)
│   ├── pages/            # Page views — Dashboard, Simulation, Saved, About
│   ├── services/         # Simulator engine, storage, export logic
│   ├── hooks/            # Custom React hooks (Zustand store)
│   ├── models/           # TypeScript interfaces & data models
│   ├── utils/            # Validators, color helpers, CSV parser
│   ├── styles/           # Global CSS & Tailwind config
│   ├── App.tsx           # Root component with routing
│   └── main.tsx          # Entry point
├── tests/                # Unit & integration tests (Vitest)
├── index.html            # HTML entry
├── vite.config.ts        # Vite configuration
├── tailwind.config.js    # Tailwind CSS configuration
├── tsconfig.json         # TypeScript configuration
└── package.json
```

---

## 🎮 How to Use

1. **Add Processes** — Use the form on the Dashboard to add processes manually, generate random ones, or import from CSV.  
2. **Select Algorithms** — Pick one or more scheduling algorithms to compare.  
3. **Run Simulation** — Hit "Run Simulation" to execute and see results.  
4. **Explore Results** — View animated Gantt charts, per-process metrics, queue states, and side-by-side comparisons.  
5. **Export** — Download results as PDF or CSV, or save to browser storage.  

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **React 18** | Component-based UI |
| **TypeScript** | Type-safe development |
| **Vite** | Fast dev server & bundler |
| **Tailwind CSS** | Utility-first styling |
| **D3.js** | Data-driven Gantt chart visualization |
| **Zustand** | Lightweight state management |
| **jsPDF + html2canvas** | PDF report generation |
| **PapaParse** | CSV parsing |
| **Vitest** | Unit testing framework |

---

## 🧪 Testing

```bash
npm test                 # Run all tests
npm test -- --watch      # Watch mode
npm run test:coverage    # Coverage report
npm run test:ui          # Visual test UI
```

---

## 📚 Algorithm Reference

| Algorithm | Type | Key Idea |
|---|---|---|
| **FCFS** | Non-preemptive | First process to arrive runs first |
| **SJF** | Non-preemptive | Shortest burst time runs first |
| **LJF** | Non-preemptive | Longest burst time runs first |
| **Priority** | Non-preemptive | Highest priority process runs first |
| **HRRN** | Non-preemptive | Highest response ratio next |
| **Round Robin** | Preemptive | Fixed time quantum per process |
| **SRTF** | Preemptive | Shortest remaining time first |
| **LRJF** | Preemptive | Longest remaining job first |
| **Priority (P)** | Preemptive | Preemptive priority scheduling |
| **MLQ** | Advanced | Fixed-priority multi-level queues |
| **MLFQ** | Advanced | Dynamic feedback-based queues |

---

## 📖 Educational Context

This project is inspired by concepts from:

- **Silberschatz, Galvin, Gagne** — *Operating System Concepts*  
- Standard OS coursework covering process scheduling, CPU utilization, and context switching  

Each algorithm includes canonical test cases derived from textbook examples.

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<p align="center">
  Built with ❤️ by <strong>Dev Gaglani</strong> — Sardar Patel Institute of Technology (SPIT)
</p>
