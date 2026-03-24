/\*\*

- README for algorithms folder
-
- This folder contains all scheduling algorithm implementations.
-
- Structure:
- - base.ts: Base class that all algorithms inherit from
- - NonPreemptive/: Non-preemptive algorithms
- - Preemptive/: Preemptive algorithms
- - Advanced/: Advanced algorithms (MLQ, MLFQ)
- - index.ts: Algorithm registry and factory
-
- Each algorithm implements SchedulingAlgorithm and provides:
- - simulate(): Returns event log of execution
- - Deterministic scheduling logic
- - Event generation for animation
    \*/
