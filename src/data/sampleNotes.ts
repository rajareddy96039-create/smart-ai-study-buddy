export interface SampleNote {
  id: string;
  title: string;
  subject: string;
  content: string;
}

export const SAMPLE_NOTES: SampleNote[] = [
  {
    id: 'cellular-respiration',
    title: 'Cellular Respiration & ATP Production',
    subject: 'Biology',
    content: `Cellular Respiration: How Cells Harvest Chemical Energy

1. Overview
Cellular respiration is the metabolic process by which cells convert biochemical energy from nutrients (primarily glucose, C6H12O6) into adenosine triphosphate (ATP), the primary energy currency of the cell. The overall aerobic equation is:
C6H12O6 + 6 O2 -> 6 CO2 + 6 H2O + ~30-32 ATP + Heat.
This process involves redox (oxidation-reduction) reactions: glucose is oxidized (loses electrons/hydrogen), while oxygen is reduced (gains electrons/hydrogen) to form water.

2. Stage 1: Glycolysis (Cytosol)
- Location: Cytoplasm (cytosol); occurs in both aerobic and anaerobic organisms and does not require oxygen.
- Process: A 6-carbon glucose molecule is split into two 3-carbon pyruvate molecules through a 10-step enzymatic pathway.
- Energy Investment Phase: Uses 2 ATP to phosphorylate glucose and fructose-6-phosphate (regulated by phosphofructokinase, PFK, a key allosteric pacemaker enzyme).
- Energy Payoff Phase: Produces 4 ATP via substrate-level phosphorylation and 2 NADH.
- Net Yield per glucose: 2 Pyruvate, 2 Net ATP, 2 NADH.

3. Pyruvate Oxidation & Citric Acid Cycle / Krebs Cycle (Mitochondrial Matrix)
- In the presence of oxygen, pyruvate enters the mitochondrial matrix. Pyruvate dehydrogenase converts each 3-carbon pyruvate into a 2-carbon Acetyl-CoA, releasing 1 CO2 and generating 1 NADH (so 2 CO2 and 2 NADH per glucose).
- The Citric Acid Cycle (Krebs Cycle) combines 2-carbon Acetyl-CoA with 4-carbon oxaloacetate to form 6-carbon citrate. Through 8 steps, citrate is oxidized back to oxaloacetate.
- Yield per glucose (two turns of the cycle): 4 CO2, 2 ATP (or GTP via substrate-level phosphorylation), 6 NADH, and 2 FADH2.

4. Stage 3: Oxidative Phosphorylation (Inner Mitochondrial Membrane / Cristae)
- Electron Transport Chain (ETC): NADH and FADH2 donate high-energy electrons to protein complexes I-IV embedded in the inner mitochondrial membrane. As electrons flow down the chain toward oxygen (the final electron acceptor), Complexes I, III, and IV pump protons (H+) from the mitochondrial matrix into the intermembrane space, creating an electrochemical proton gradient (proton-motive force).
- Oxygen's Role: At Complex IV, oxygen combines with electrons and H+ to form H2O. Without oxygen, the ETC backs up and halts.
- Chemiosmosis & ATP Synthase: Protons flow back into the matrix down their concentration gradient through ATP synthase, driving the mechanical rotation of the enzyme to phosphorylate ADP + Pi into ~26-28 ATP.

5. Anaerobic Respiration & Fermentation
- When oxygen is absent, cells regenerate NAD+ so glycolysis can continue producing 2 ATP per glucose.
- Lactic Acid Fermentation (muscle cells, certain bacteria): Pyruvate is reduced directly by NADH to form lactate and NAD+.
- Alcohol Fermentation (yeast): Pyruvate releases CO2 to become acetaldehyde, which is reduced by NADH to ethanol and NAD+.`,
  },
  {
    id: 'os-scheduling',
    title: 'Operating Systems: CPU Scheduling & Deadlocks',
    subject: 'Computer Science',
    content: `CPU Scheduling & Deadlock Handling in Operating Systems

1. CPU Scheduling Fundamentals
In multiprogrammed operating systems, the CPU scheduler selects which process in the ready queue gets allocated to the CPU core. A process alternates between CPU bursts and I/O bursts.
Key scheduling criteria:
- CPU Utilization: Keep the CPU as busy as possible (ideally 40%-90%).
- Throughput: Number of processes completed per unit time.
- Turnaround Time: Total time from submission to completion (waiting + execution + I/O).
- Waiting Time: Total time a process spends waiting in the ready queue.
- Response Time: Time from submission until the first response is produced (critical for interactive systems).

2. Common Scheduling Algorithms
- First-Come, First-Served (FCFS): Non-preemptive FIFO queue. Simple to implement, but suffers from the Convoy Effect where short processes wait behind one long CPU-bound process, increasing average waiting time.
- Shortest-Job-First (SJF) / Shortest-Remaining-Time-First (SRTF): Schedules the process with the smallest next CPU burst. Provably optimal for minimizing average waiting time, but impossible to know exact future CPU burst length (approximated using exponential averaging) and can cause starvation of long processes.
- Priority Scheduling: Each process has a priority number. Can suffer from indefinite blocking (starvation), solved by Aging (gradually increasing priority of waiting processes).
- Round Robin (RR): Preemptive algorithm designed for time-sharing systems. Each process gets a small fixed time quantum (q, typically 10-100 ms). If q is too large, RR degrades to FCFS; if q is too small, frequent context switches create high overhead.
- Multilevel Feedback Queue (MLFQ): Multiple queues with different priorities and time quanta; processes move between queues based on CPU burst behavior, balancing interactive response time and batch throughput.

3. Deadlocks
A deadlock is a permanent blocking situation where a set of processes are each waiting for an event/resource held by another process in the set.
Coffman's Four Necessary Conditions (all 4 must hold simultaneously for deadlock):
1. Mutual Exclusion: At least one resource must be held in a non-sharable mode.
2. Hold and Wait: A process holds at least one resource while waiting to acquire additional resources held by others.
3. No Preemption: Resources cannot be forcibly taken away; they must be released voluntarily.
4. Circular Wait: A closed chain of processes exists where each waits for a resource held by the next.

4. Deadlock Handling Strategies
- Prevention: Break at least one of the 4 Coffman conditions (e.g., require strict resource ordering to prevent Circular Wait).
- Avoidance: Require advance information on maximum resource needs and only grant requests that keep the system in a Safe State (e.g., Banker's Algorithm).
- Detection & Recovery: Allow deadlocks to occur, periodically run cycle detection on the Resource Allocation Graph or Wait-For Graph, and recover via process termination or resource preemption.`,
  },
  {
    id: 'macroeconomics-policy',
    title: 'Macroeconomics: Monetary & Fiscal Policy',
    subject: 'Economics',
    content: `Macroeconomic Stabilization: Monetary and Fiscal Policy

1. Aggregate Demand (AD) & Aggregate Supply (AS)
Aggregate Demand represents the total quantity of goods and services demanded across the economy at different price levels: AD = C + I + G + NX (Consumption + Investment + Government Spending + Net Exports).
Short-Run Aggregate Supply (SRAS) slopes upward because wages and some input prices are sticky in the short run. Long-Run Aggregate Supply (LRAS) is vertical at Potential GDP (full employment output), determined by labor, capital, natural resources, and technology.

2. Monetary Policy (Central Bank / Federal Reserve)
Monetary policy adjusts the money supply and interest rates to pursue dual mandates: price stability (low, stable inflation) and maximum sustainable employment.
Primary Tools:
- Open Market Operations (OMO) / Interest on Reserve Balances (IORB): Buying government bonds injects reserves into the banking system, lowering the federal funds rate and encouraging borrowing. Selling bonds drains reserves and raises interest rates.
- Discount Rate: The interest rate the central bank charges commercial banks for short-term emergency loans.
- Reserve Requirements: Fraction of deposits banks must hold as reserves (rarely altered in modern systems like the US, which relies on ample-reserves frameworks).

Expansionary Monetary Policy (during recession): Lowers interest rates -> stimulates business investment (I) and durable consumption (C) -> shifts AD right -> higher output and lower unemployment.
Contractionary Monetary Policy (during high inflation): Raises interest rates -> dampens borrowing and spending -> shifts AD left -> cools inflation.

3. Fiscal Policy (Government Budget)
Fiscal policy uses government spending (G) and taxation (T) to influence economic activity.
- Expansionary Fiscal Policy: Increasing G or cutting T to close a recessionary gap. Because of the Spending Multiplier (1 / (1 - MPC)), an initial dollar of government spending increases total GDP by more than one dollar as recipients re-spend income. The Tax Multiplier (-MPC / (1 - MPC)) is slightly smaller in magnitude because households save a portion (MPS = 1 - MPC) of tax cuts.
- Contractionary Fiscal Policy: Cutting G or raising T to close an inflationary gap.
- Crowding-Out Effect: When expansionary fiscal policy requires large government borrowing, increased demand for loanable funds pushes up real interest rates, which can reduce private business investment (I), partially offsetting the fiscal stimulus.
- Automatic Stabilizers: Progressive income taxes and unemployment insurance automatically cushion recessions without new legislation.`,
  },
];
