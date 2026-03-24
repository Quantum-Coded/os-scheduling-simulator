/**
 * Comprehensive Test Runner for All 9 Scheduling Algorithms
 * Tests with multiple preset inputs and compares results
 */

import { IProcess } from '@models/types';
import { createAlgorithm } from '@algorithms/index';

interface TestResult {
  algorithm: string;
  testCase: string;
  avgTurnaround: number;
  avgWaiting: number;
  totalTime: number;
  success: boolean;
  error?: string;
}

const testCases: { [key: string]: IProcess[] } = {
  Simple: [
    { pid: 'P1', arrivalTime: 0, burstTime: 8, priority: 0 },
    { pid: 'P2', arrivalTime: 1, burstTime: 4, priority: 0 },
    { pid: 'P3', arrivalTime: 2, burstTime: 2, priority: 0 }
  ],
  Priority: [
    { pid: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
    { pid: 'P2', arrivalTime: 0, burstTime: 3, priority: 0 },
    { pid: 'P3', arrivalTime: 0, burstTime: 4, priority: 1 }
  ],
  Staggered: [
    { pid: 'P1', arrivalTime: 0, burstTime: 4, priority: 0 },
    { pid: 'P2', arrivalTime: 2, burstTime: 2, priority: 0 },
    { pid: 'P3', arrivalTime: 4, burstTime: 3, priority: 0 }
  ],
  LargeBursts: [
    { pid: 'P1', arrivalTime: 0, burstTime: 20, priority: 0 },
    { pid: 'P2', arrivalTime: 5, burstTime: 15, priority: 0 },
    { pid: 'P3', arrivalTime: 10, burstTime: 10, priority: 0 }
  ],
  Many: [
    { pid: 'P1', arrivalTime: 0, burstTime: 1, priority: 0 },
    { pid: 'P2', arrivalTime: 0, burstTime: 1, priority: 0 },
    { pid: 'P3', arrivalTime: 0, burstTime: 1, priority: 0 },
    { pid: 'P4', arrivalTime: 0, burstTime: 1, priority: 0 },
    { pid: 'P5', arrivalTime: 0, burstTime: 1, priority: 0 }
  ]
};

const algorithms = [
  { name: 'FCFS', type: 'FCFS' },
  { name: 'SJF', type: 'SJF' },
  { name: 'RR', type: 'RR' },
  { name: 'SRTF', type: 'SRTF' },
  { name: 'LJF', type: 'LJF' },
  { name: 'LRJF', type: 'LRJF' },
  { name: 'Priority', type: 'Priority' },
  { name: 'PriorityPreemptive', type: 'PriorityPreemptive' },
  { name: 'HRRN', type: 'HRRN' }
];

export async function runComprehensiveTests(): Promise<void> {
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║    Comprehensive Algorithm Test Runner                  ║');
  console.log('║       Testing All 9 Algorithms with 5 Test Cases        ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  const results: TestResult[] = [];
  let totalTests = 0;
  let passedTests = 0;

  for (const [testName, processes] of Object.entries(testCases)) {
    console.log(`\n🧪 Test Case: ${testName}`);
    console.log('━'.repeat(60));

    for (const algo of algorithms) {
      totalTests++;

      try {
        const algorithm = createAlgorithm(algo.type as any, processes, { timeQuantum: 4 });
        const eventLog = algorithm.simulate();

        // Validate event log
        if (!Array.isArray(eventLog) || eventLog.length === 0) {
          throw new Error('Invalid event log returned');
        }

        // Calculate metrics
        const runEvents = eventLog.filter((e) => e.eventType === 'run');
        if (runEvents.length === 0) {
          throw new Error('No run events in schedule');
        }

        const totalTime = Math.max(...eventLog.map((e) => e.endTime), 0);
        let totalTurnaround = 0;
        let totalWaiting = 0;

        for (const p of processes) {
          const pRunEvents = runEvents.filter((e) => e.pid === p.pid);
          if (pRunEvents.length === 0) {
            throw new Error(`Process ${p.pid} not scheduled`);
          }

          // Unused pStartTime computation removed per TS strict standards
          const pEndTime = Math.max(...pRunEvents.map((e) => e.endTime));

          const turnaround = pEndTime - p.arrivalTime;
          const waiting = turnaround - p.burstTime;

          totalTurnaround += turnaround;
          totalWaiting += waiting;
        }

        const avgTurnaround = totalTurnaround / processes.length;
        const avgWaiting = totalWaiting / processes.length;

        const result: TestResult = {
          algorithm: algo.name,
          testCase: testName,
          avgTurnaround,
          avgWaiting,
          totalTime,
          success: true
        };

        results.push(result);
        passedTests++;

        console.log(
          `  ✅ ${algo.name.padEnd(20)} | TAT: ${avgTurnaround.toFixed(2).padEnd(6)} | WT: ${avgWaiting.toFixed(2).padEnd(6)} | Time: ${totalTime}`
        );
      } catch (error) {
        const result: TestResult = {
          algorithm: algo.name,
          testCase: testName,
          avgTurnaround: 0,
          avgWaiting: 0,
          totalTime: 0,
          success: false,
          error: (error as Error).message
        };

        results.push(result);
        console.log(`  ❌ ${algo.name.padEnd(20)} | Error: ${(error as Error).message}`);
      }
    }
  }

  // Summary
  console.log('\n\n╔════════════════════════════════════════════════════════╗');
  console.log('║                    Test Summary                         ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  console.log(`Total Tests: ${totalTests}`);
  console.log(`Passed: ${passedTests} ✅`);
  console.log(`Failed: ${totalTests - passedTests} ❌`);
  console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%\n`);

  // Per-algorithm summary
  console.log('Per-Algorithm Results:');
  console.log('─'.repeat(60));

  const algoResults = new Map<string, { passed: number; total: number }>();

  for (const algo of algorithms) {
    const algoTests = results.filter((r) => r.algorithm === algo.name);
    const algoPass = algoTests.filter((r) => r.success).length;
    algoResults.set(algo.name, { passed: algoPass, total: algoTests.length });
    console.log(`  ${algo.name.padEnd(20)} | ${algoPass}/${algoTests.length} tests passed`);
  }

  // Best performers
  console.log('\n🏆 Best Performers:');
  console.log('─'.repeat(60));

  const successfulResults = results.filter((r) => r.success);

  const bestTurnaround = successfulResults.reduce((min, r) =>
    r.avgTurnaround < min.avgTurnaround ? r : min
  );
  const bestWaiting = successfulResults.reduce((min, r) =>
    r.avgWaiting < min.avgWaiting ? r : min
  );
  const bestTotal = successfulResults.reduce((min, r) => (r.totalTime < min.totalTime ? r : min));

  console.log(
    `  Best Avg Turnaround: ${bestTurnaround.algorithm} on ${bestTurnaround.testCase} (${bestTurnaround.avgTurnaround.toFixed(2)})`
  );
  console.log(
    `  Best Avg Waiting:    ${bestWaiting.algorithm} on ${bestWaiting.testCase} (${bestWaiting.avgWaiting.toFixed(2)})`
  );
  console.log(
    `  Best Total Time:     ${bestTotal.algorithm} on ${bestTotal.testCase} (${bestTotal.totalTime})`
  );

  if (passedTests === totalTests) {
    console.log('\n\n✅ All tests passed successfully!');
  } else {
    console.log(`\n\n⚠️  ${totalTests - passedTests} test(s) failed. Please review errors above.`);
  }
}

// Run if executed directly
if (require.main === module) {
  runComprehensiveTests().catch(console.error);
}
