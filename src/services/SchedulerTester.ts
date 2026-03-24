/**
 * Interactive User Input Handler for Scheduler Simulator
 * Allows users to input processes and test all algorithms
 */

import { IProcess } from '@models/types';
import { createAlgorithm } from '@algorithms/index';
import * as readline from 'readline';

export class SchedulerTester {
  private rl: readline.Interface;
  private processes: IProcess[] = [];

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  /**
   * Start interactive testing session
   */
  async start(): Promise<void> {
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║    Scheduler Simulator - Interactive Testing Tool       ║');
    console.log('║              All 9 Scheduling Algorithms                ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');

    while (true) {
      const action = await this.prompt(
        '\nMain Menu:\n1. Input processes manually\n2. Load preset examples\n3. Test all algorithms\n4. Exit\n\nChoice (1-4): '
      );

      switch (action.trim()) {
        case '1':
          await this.inputProcessesManually();
          break;
        case '2':
          await this.loadPresetExamples();
          break;
        case '3':
          if (this.processes.length === 0) {
            console.log('\n❌ No processes loaded. Please input or load processes first.');
            break;
          }
          await this.testAllAlgorithms();
          break;
        case '4':
          console.log('\n✅ Thank you for using Scheduler Simulator!');
          this.rl.close();
          return;
        default:
          console.log('\n❌ Invalid choice. Please try again.');
      }
    }
  }

  /**
   * Manually input processes
   */
  private async inputProcessesManually(): Promise<void> {
    console.log('\n📝 Process Input Mode');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Format: PID ArrivalTime BurstTime Priority');
    console.log('Example: P1 0 8 0\n');

    this.processes = [];

    while (true) {
      const input = await this.prompt('Enter process (or "done" to finish): ');

      if (input.toLowerCase() === 'done') break;

      const parts = input.trim().split(/\s+/);
      if (parts.length !== 4) {
        console.log('❌ Invalid format. Use: PID ArrivalTime BurstTime Priority');
        continue;
      }

      const process: IProcess = {
        pid: parts[0],
        arrivalTime: parseInt(parts[1], 10),
        burstTime: parseInt(parts[2], 10),
        priority: parseInt(parts[3], 10)
      };

      if (isNaN(process.arrivalTime) || isNaN(process.burstTime) || isNaN(process.priority)) {
        console.log('❌ Invalid numbers. Please check arrival time, burst time, and priority.');
        continue;
      }

      if (process.burstTime <= 0) {
        console.log('❌ Burst time must be positive.');
        continue;
      }

      this.processes.push(process);
      console.log(
        `✅ Added ${process.pid}: AT=${process.arrivalTime}, BT=${process.burstTime}, PR=${process.priority}`
      );
    }

    console.log(`\n✅ Loaded ${this.processes.length} processes`);
  }

  /**
   * Load preset examples
   */
  private async loadPresetExamples(): Promise<void> {
    console.log('\n📚 Preset Examples');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    const examples: { [key: string]: IProcess[] } = {
      '1': [
        { pid: 'P1', arrivalTime: 0, burstTime: 8, priority: 0 },
        { pid: 'P2', arrivalTime: 1, burstTime: 4, priority: 0 },
        { pid: 'P3', arrivalTime: 2, burstTime: 2, priority: 0 }
      ],
      '2': [
        { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
        { pid: 'P2', arrivalTime: 0, burstTime: 3, priority: 0 },
        { pid: 'P3', arrivalTime: 0, burstTime: 4, priority: 1 }
      ],
      '3': [
        { pid: 'P1', arrivalTime: 0, burstTime: 10, priority: 0 },
        { pid: 'P2', arrivalTime: 2, burstTime: 5, priority: 0 },
        { pid: 'P3', arrivalTime: 4, burstTime: 3, priority: 0 }
      ],
      '4': [
        { pid: 'P1', arrivalTime: 0, burstTime: 20, priority: 0 },
        { pid: 'P2', arrivalTime: 5, burstTime: 15, priority: 0 },
        { pid: 'P3', arrivalTime: 10, burstTime: 10, priority: 0 }
      ],
      '5': [
        { pid: 'P1', arrivalTime: 0, burstTime: 8, priority: 0 },
        { pid: 'P2', arrivalTime: 0, burstTime: 5, priority: 3 },
        { pid: 'P3', arrivalTime: 0, burstTime: 4, priority: 6 },
        { pid: 'P4', arrivalTime: 2, burstTime: 3, priority: 2 }
      ],
      '6': [
        { pid: 'P1', arrivalTime: 0, burstTime: 15, priority: 0 },
        { pid: 'P2', arrivalTime: 1, burstTime: 2, priority: 0 },
        { pid: 'P3', arrivalTime: 3, burstTime: 1, priority: 0 }
      ]
    };

    console.log('1. Simple Test (AT: 0,1,2 | BT: 8,4,2)');
    console.log('2. Priority Test (PR: 2,0,1)');
    console.log('3. Staggered Arrivals (AT: 0,2,4)');
    console.log('4. Large Bursts (BT: 20,15,10)');
    console.log('5. MLQ Test (Multiple priorities: 0,3,6,2)');
    console.log('6. MLFQ Test (Long + short jobs)');

    const choice = await this.prompt('\nSelect example (1-6): ');

    if (examples[choice.trim()]) {
      this.processes = examples[choice.trim()];
      console.log(`\n✅ Loaded preset example ${choice.trim()}`);
      this.displayProcesses();
    } else {
      console.log('\n❌ Invalid choice.');
    }
  }

  /**
   * Test all 11 algorithms
   */
  private async testAllAlgorithms(): Promise<void> {
    console.log('\n🧪 Testing All 11 Scheduling Algorithms');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    const algorithms: Array<{ name: string; type: any }> = [
      { name: 'FCFS', type: 'FCFS' },
      { name: 'SJF ', type: 'SJF' },
      { name: 'RR  ', type: 'RR' },
      { name: 'SRTF', type: 'SRTF' },
      { name: 'LJF ', type: 'LJF' },
      { name: 'LRJF', type: 'LRJF' },
      { name: 'HRRN', type: 'HRRN' },
      { name: 'Prio', type: 'Priority' },
      { name: 'PreP', type: 'PriorityPreemptive' },
      { name: 'MLQ ', type: 'MLQ' },
      { name: 'MLFQ', type: 'MLFQ' }
    ];

    const results: Array<{
      algo: string;
      avgTurnaround: number;
      avgWaiting: number;
      totalTime: number;
    }> = [];

    for (const algo of algorithms) {
      try {
        const algorithm = createAlgorithm(algo.type, this.processes, { timeQuantum: 4 });
        const eventLog = algorithm.simulate();

        // Calculate metrics
        const runEvents = eventLog.filter((e) => e.eventType === 'run');
        const totalTime = Math.max(...eventLog.map((e) => e.endTime), 0);

        let totalTurnaround = 0;
        let totalWaiting = 0;

        for (const p of this.processes) {
          // Start time calculation removed because the original TS linter flagged it as unused
          const pEndTime = Math.max(
            ...runEvents.filter((e) => e.pid === p.pid).map((e) => e.endTime)
          );

          const turnaround = pEndTime - p.arrivalTime;
          const waiting = turnaround - p.burstTime;

          totalTurnaround += turnaround;
          totalWaiting += waiting;
        }

        const avgTurnaround = totalTurnaround / this.processes.length;
        const avgWaiting = totalWaiting / this.processes.length;

        results.push({
          algo: algo.name,
          avgTurnaround,
          avgWaiting,
          totalTime
        });

        console.log(
          `✅ ${algo.name} | Turnaround: ${avgTurnaround.toFixed(2)} | Waiting: ${avgWaiting.toFixed(2)} | Total: ${totalTime}`
        );
      } catch (error) {
        console.log(`❌ ${algo.name} - Error: ${(error as Error).message}`);
      }
    }

    // Show comparison
    console.log('\n📊 Algorithm Comparison');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    const bestTurnaround = results.reduce((min, r) =>
      r.avgTurnaround < min.avgTurnaround ? r : min
    );
    const bestWaiting = results.reduce((min, r) => (r.avgWaiting < min.avgWaiting ? r : min));
    const bestTotal = results.reduce((min, r) => (r.totalTime < min.totalTime ? r : min));

    console.log(
      `🏆 Best Average Turnaround: ${bestTurnaround.algo} (${bestTurnaround.avgTurnaround.toFixed(2)})`
    );
    console.log(
      `🏆 Best Average Waiting:   ${bestWaiting.algo} (${bestWaiting.avgWaiting.toFixed(2)})`
    );
    console.log(`🏆 Best Total Time:        ${bestTotal.algo} (${bestTotal.totalTime})`);
  }

  /**
   * Display current processes
   */
  private displayProcesses(): void {
    if (this.processes.length === 0) return;

    console.log('\n📋 Current Processes:');
    console.log('PID | Arrival | Burst | Priority');
    console.log('────┼─────────┼───────┼──────────');

    for (const p of this.processes) {
      console.log(
        `${p.pid.padEnd(3)} | ${String(p.arrivalTime).padEnd(7)} | ${String(p.burstTime).padEnd(5)} | ${p.priority}`
      );
    }
  }

  /**
   * Prompt user for input
   */
  private prompt(question: string): Promise<string> {
    return new Promise((resolve) => {
      this.rl.question(question, resolve);
    });
  }
}

// Run if executed directly
if (require.main === module) {
  const tester = new SchedulerTester();
  tester.start().catch(console.error);
}
