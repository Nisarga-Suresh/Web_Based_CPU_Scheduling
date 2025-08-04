import { type ProcessInput, type SimulationRequest, type SimulationOutput } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  runSimulation(request: SimulationRequest): Promise<SimulationOutput>;
  compareAlgorithms(processes: ProcessInput[]): Promise<Record<string, SimulationOutput>>;
}

export class MemStorage implements IStorage {
  constructor() {}

  async runSimulation(request: SimulationRequest): Promise<SimulationOutput> {
    const { algorithm, timeQuantum, processes } = request;
    
    switch (algorithm) {
      case "fcfs":
        return this.runFCFS(processes);
      case "sjf":
        return this.runSJF(processes);
      case "sjf_preemptive":
        return this.runSJFPreemptive(processes);
      case "rr":
        return this.runRoundRobin(processes, timeQuantum || 2);
      case "priority":
        return this.runPriority(processes);
      case "priority_preemptive":
        return this.runPriorityPreemptive(processes);
      default:
        throw new Error("Invalid algorithm");
    }
  }

  async compareAlgorithms(processes: ProcessInput[]): Promise<Record<string, SimulationOutput>> {
    const algorithms = ["fcfs", "sjf", "sjf_preemptive", "rr", "priority", "priority_preemptive"] as const;
    const results: Record<string, SimulationOutput> = {};
    
    for (const algorithm of algorithms) {
      const request: SimulationRequest = {
        algorithm,
        timeQuantum: algorithm === "rr" ? 2 : undefined,
        processes,
      };
      results[algorithm] = await this.runSimulation(request);
    }
    
    return results;
  }

  private runFCFS(processes: ProcessInput[]): SimulationOutput {
    const sortedProcesses = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
    const results = [];
    const ganttChart = [];
    const executionSteps = [];
    let currentTime = 0;

    for (const process of sortedProcesses) {
      if (currentTime < process.arrivalTime) {
        currentTime = process.arrivalTime;
      }

      const startTime = currentTime;
      const completionTime = currentTime + process.burstTime;
      const turnaroundTime = completionTime - process.arrivalTime;
      const waitingTime = turnaroundTime - process.burstTime;
      const responseTime = startTime - process.arrivalTime;

      results.push({
        processId: process.processId,
        arrivalTime: process.arrivalTime,
        burstTime: process.burstTime,
        priority: process.priority,
        completionTime,
        turnaroundTime,
        waitingTime,
        responseTime,
      });

      ganttChart.push({
        processId: process.processId,
        startTime,
        endTime: completionTime,
      });

      executionSteps.push(`t=${startTime}: Process ${process.processId} starts execution`);
      executionSteps.push(`t=${completionTime}: Process ${process.processId} completes`);

      currentTime = completionTime;
    }

    return this.calculateMetrics(results, ganttChart, executionSteps);
  }

  private runSJF(processes: ProcessInput[]): SimulationOutput {
    const sortedProcesses = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
    const results = [];
    const ganttChart = [];
    const executionSteps = [];
    const readyQueue = [];
    let currentTime = 0;
    let processIndex = 0;

    while (processIndex < sortedProcesses.length || readyQueue.length > 0) {
      // Add all processes that have arrived to the ready queue
      while (processIndex < sortedProcesses.length && sortedProcesses[processIndex].arrivalTime <= currentTime) {
        readyQueue.push(sortedProcesses[processIndex]);
        processIndex++;
      }

      if (readyQueue.length === 0) {
        // No processes ready, jump to next arrival
        if (processIndex < sortedProcesses.length) {
          currentTime = sortedProcesses[processIndex].arrivalTime;
          continue;
        }
        break;
      }

      // Select process with shortest burst time
      readyQueue.sort((a, b) => a.burstTime - b.burstTime);
      const process = readyQueue.shift()!;

      const startTime = currentTime;
      const completionTime = currentTime + process.burstTime;
      const turnaroundTime = completionTime - process.arrivalTime;
      const waitingTime = turnaroundTime - process.burstTime;
      const responseTime = startTime - process.arrivalTime;

      results.push({
        processId: process.processId,
        arrivalTime: process.arrivalTime,
        burstTime: process.burstTime,
        priority: process.priority,
        completionTime,
        turnaroundTime,
        waitingTime,
        responseTime,
      });

      ganttChart.push({
        processId: process.processId,
        startTime,
        endTime: completionTime,
      });

      executionSteps.push(`t=${startTime}: Process ${process.processId} starts execution (SJF)`);
      executionSteps.push(`t=${completionTime}: Process ${process.processId} completes`);

      currentTime = completionTime;
    }

    return this.calculateMetrics(results, ganttChart, executionSteps);
  }

  private runRoundRobin(processes: ProcessInput[], timeQuantum: number): SimulationOutput {
    const sortedProcesses = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
    const results = [];
    const ganttChart = [];
    const executionSteps = [];
    const readyQueue = [];
    const processData = new Map();
    let currentTime = 0;
    let processIndex = 0;

    // Initialize process data
    for (const process of processes) {
      processData.set(process.processId, {
        ...process,
        remainingTime: process.burstTime,
        responseTime: -1,
        startTime: -1,
      });
    }

    while (processIndex < sortedProcesses.length || readyQueue.length > 0) {
      // Add all processes that have arrived to the ready queue
      while (processIndex < sortedProcesses.length && sortedProcesses[processIndex].arrivalTime <= currentTime) {
        readyQueue.push(sortedProcesses[processIndex].processId);
        processIndex++;
      }

      if (readyQueue.length === 0) {
        if (processIndex < sortedProcesses.length) {
          currentTime = sortedProcesses[processIndex].arrivalTime;
          continue;
        }
        break;
      }

      const processId: string = readyQueue.shift()!;
      const processInfo = processData.get(processId);
      
      if (processInfo.responseTime === -1) {
        processInfo.responseTime = currentTime - processInfo.arrivalTime;
        processInfo.startTime = currentTime;
      }

      const executionTime = Math.min(timeQuantum, processInfo.remainingTime);
      const startTime = currentTime;
      const endTime = currentTime + executionTime;

      ganttChart.push({
        processId,
        startTime,
        endTime,
      });

      executionSteps.push(`t=${startTime}: Process ${processId} executes for ${executionTime} units (RR)`);

      processInfo.remainingTime -= executionTime;
      currentTime = endTime;

      // Add newly arrived processes
      while (processIndex < sortedProcesses.length && sortedProcesses[processIndex].arrivalTime <= currentTime) {
        readyQueue.push(sortedProcesses[processIndex].processId);
        processIndex++;
      }

      if (processInfo.remainingTime > 0) {
        readyQueue.push(processId);
      } else {
        const completionTime = currentTime;
        const turnaroundTime = completionTime - processInfo.arrivalTime;
        const waitingTime = turnaroundTime - processInfo.burstTime;

        results.push({
          processId,
          arrivalTime: processInfo.arrivalTime,
          burstTime: processInfo.burstTime,
          priority: processInfo.priority,
          completionTime,
          turnaroundTime,
          waitingTime,
          responseTime: processInfo.responseTime,
        });

        executionSteps.push(`t=${completionTime}: Process ${processId} completes`);
      }
    }

    return this.calculateMetrics(results, ganttChart, executionSteps);
  }

  private runPriority(processes: ProcessInput[]): SimulationOutput {
    const sortedProcesses = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
    const results = [];
    const ganttChart = [];
    const executionSteps = [];
    const readyQueue = [];
    let currentTime = 0;
    let processIndex = 0;

    while (processIndex < sortedProcesses.length || readyQueue.length > 0) {
      // Add all processes that have arrived to the ready queue
      while (processIndex < sortedProcesses.length && sortedProcesses[processIndex].arrivalTime <= currentTime) {
        readyQueue.push(sortedProcesses[processIndex]);
        processIndex++;
      }

      if (readyQueue.length === 0) {
        if (processIndex < sortedProcesses.length) {
          currentTime = sortedProcesses[processIndex].arrivalTime;
          continue;
        }
        break;
      }

      // Select process with highest priority (lowest number)
      readyQueue.sort((a, b) => (a.priority || 999) - (b.priority || 999));
      const process = readyQueue.shift()!;

      const startTime = currentTime;
      const completionTime = currentTime + process.burstTime;
      const turnaroundTime = completionTime - process.arrivalTime;
      const waitingTime = turnaroundTime - process.burstTime;
      const responseTime = startTime - process.arrivalTime;

      results.push({
        processId: process.processId,
        arrivalTime: process.arrivalTime,
        burstTime: process.burstTime,
        priority: process.priority,
        completionTime,
        turnaroundTime,
        waitingTime,
        responseTime,
      });

      ganttChart.push({
        processId: process.processId,
        startTime,
        endTime: completionTime,
      });

      executionSteps.push(`t=${startTime}: Process ${process.processId} starts execution (Priority: ${process.priority || 'N/A'})`);
      executionSteps.push(`t=${completionTime}: Process ${process.processId} completes`);

      currentTime = completionTime;
    }

    return this.calculateMetrics(results, ganttChart, executionSteps);
  }

  private runSJFPreemptive(processes: ProcessInput[]): SimulationOutput {
    const sortedProcesses = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
    const results = [];
    const ganttChart = [];
    const executionSteps = [];
    const processData = new Map();
    let currentTime = 0;
    let processIndex = 0;

    // Initialize process data
    for (const process of processes) {
      processData.set(process.processId, {
        ...process,
        remainingTime: process.burstTime,
        responseTime: -1,
        startTime: -1,
      });
    }

    while (processIndex < sortedProcesses.length || Array.from(processData.values()).some(p => p.remainingTime > 0)) {
      // Add all processes that have arrived
      while (processIndex < sortedProcesses.length && sortedProcesses[processIndex].arrivalTime <= currentTime) {
        processIndex++;
      }

      // Get all processes that have arrived and still have remaining time
      const availableProcesses = Array.from(processData.values()).filter(
        p => p.arrivalTime <= currentTime && p.remainingTime > 0
      );

      if (availableProcesses.length === 0) {
        if (processIndex < sortedProcesses.length) {
          currentTime = sortedProcesses[processIndex].arrivalTime;
          continue;
        }
        break;
      }

      // Select process with shortest remaining time
      availableProcesses.sort((a, b) => a.remainingTime - b.remainingTime);
      const currentProcess = availableProcesses[0];

      if (currentProcess.responseTime === -1) {
        currentProcess.responseTime = currentTime - currentProcess.arrivalTime;
        currentProcess.startTime = currentTime;
      }

      // Determine how long to execute (until next process arrives or current process finishes)
      let executionTime = currentProcess.remainingTime;
      let nextArrival = Infinity;
      
      if (processIndex < sortedProcesses.length) {
        nextArrival = sortedProcesses[processIndex].arrivalTime;
        executionTime = Math.min(executionTime, nextArrival - currentTime);
      }

      const startTime = currentTime;
      const endTime = currentTime + executionTime;

      ganttChart.push({
        processId: currentProcess.processId,
        startTime,
        endTime,
      });

      executionSteps.push(`t=${startTime}: Process ${currentProcess.processId} executes for ${executionTime} units (SRTF)`);

      currentProcess.remainingTime -= executionTime;
      currentTime = endTime;

      if (currentProcess.remainingTime === 0) {
        const completionTime = currentTime;
        const turnaroundTime = completionTime - currentProcess.arrivalTime;
        const waitingTime = turnaroundTime - currentProcess.burstTime;

        results.push({
          processId: currentProcess.processId,
          arrivalTime: currentProcess.arrivalTime,
          burstTime: currentProcess.burstTime,
          priority: currentProcess.priority,
          completionTime,
          turnaroundTime,
          waitingTime,
          responseTime: currentProcess.responseTime,
        });

        executionSteps.push(`t=${completionTime}: Process ${currentProcess.processId} completes`);
      }
    }

    return this.calculateMetrics(results, ganttChart, executionSteps);
  }

  private runPriorityPreemptive(processes: ProcessInput[]): SimulationOutput {
    const sortedProcesses = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
    const results = [];
    const ganttChart = [];
    const executionSteps = [];
    const processData = new Map();
    let currentTime = 0;
    let processIndex = 0;

    // Initialize process data
    for (const process of processes) {
      processData.set(process.processId, {
        ...process,
        remainingTime: process.burstTime,
        responseTime: -1,
        startTime: -1,
      });
    }

    while (processIndex < sortedProcesses.length || Array.from(processData.values()).some(p => p.remainingTime > 0)) {
      // Add all processes that have arrived
      while (processIndex < sortedProcesses.length && sortedProcesses[processIndex].arrivalTime <= currentTime) {
        processIndex++;
      }

      // Get all processes that have arrived and still have remaining time
      const availableProcesses = Array.from(processData.values()).filter(
        p => p.arrivalTime <= currentTime && p.remainingTime > 0
      );

      if (availableProcesses.length === 0) {
        if (processIndex < sortedProcesses.length) {
          currentTime = sortedProcesses[processIndex].arrivalTime;
          continue;
        }
        break;
      }

      // Select process with highest priority (lowest number)
      availableProcesses.sort((a, b) => (a.priority || 999) - (b.priority || 999));
      const currentProcess = availableProcesses[0];

      if (currentProcess.responseTime === -1) {
        currentProcess.responseTime = currentTime - currentProcess.arrivalTime;
        currentProcess.startTime = currentTime;
      }

      // Determine how long to execute (until next process arrives or current process finishes)
      let executionTime = currentProcess.remainingTime;
      let nextArrival = Infinity;
      
      if (processIndex < sortedProcesses.length) {
        nextArrival = sortedProcesses[processIndex].arrivalTime;
        executionTime = Math.min(executionTime, nextArrival - currentTime);
      }

      const startTime = currentTime;
      const endTime = currentTime + executionTime;

      ganttChart.push({
        processId: currentProcess.processId,
        startTime,
        endTime,
      });

      executionSteps.push(`t=${startTime}: Process ${currentProcess.processId} executes for ${executionTime} units (Priority: ${currentProcess.priority || 'N/A'}, Preemptive)`);

      currentProcess.remainingTime -= executionTime;
      currentTime = endTime;

      if (currentProcess.remainingTime === 0) {
        const completionTime = currentTime;
        const turnaroundTime = completionTime - currentProcess.arrivalTime;
        const waitingTime = turnaroundTime - currentProcess.burstTime;

        results.push({
          processId: currentProcess.processId,
          arrivalTime: currentProcess.arrivalTime,
          burstTime: currentProcess.burstTime,
          priority: currentProcess.priority,
          completionTime,
          turnaroundTime,
          waitingTime,
          responseTime: currentProcess.responseTime,
        });

        executionSteps.push(`t=${completionTime}: Process ${currentProcess.processId} completes`);
      }
    }

    return this.calculateMetrics(results, ganttChart, executionSteps);
  }

  private calculateMetrics(results: any[], ganttChart: any[], executionSteps: string[]): SimulationOutput {
    const totalProcesses = results.length;
    const averageWaitingTime = results.reduce((sum, r) => sum + r.waitingTime, 0) / totalProcesses;
    const averageTurnaroundTime = results.reduce((sum, r) => sum + r.turnaroundTime, 0) / totalProcesses;
    const averageResponseTime = results.reduce((sum, r) => sum + r.responseTime, 0) / totalProcesses;
    
    const totalExecutionTime = ganttChart.length > 0 ? ganttChart[ganttChart.length - 1].endTime : 0;
    const totalBurstTime = results.reduce((sum, r) => sum + r.burstTime, 0);
    const cpuUtilization = totalExecutionTime > 0 ? (totalBurstTime / totalExecutionTime) * 100 : 0;

    return {
      results,
      ganttChart,
      averageWaitingTime: Math.round(averageWaitingTime * 100) / 100,
      averageTurnaroundTime: Math.round(averageTurnaroundTime * 100) / 100,
      averageResponseTime: Math.round(averageResponseTime * 100) / 100,
      cpuUtilization: Math.round(cpuUtilization * 100) / 100,
      executionSteps,
    };
  }
}

export const storage = new MemStorage();
