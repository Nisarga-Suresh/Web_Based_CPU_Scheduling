import { ProcessInput, SimulationResult, GanttEntry, SimulationOutput } from "@shared/schema";

export class SchedulingAlgorithms {
  static fcfs(processes: ProcessInput[]): SimulationOutput {
    const sortedProcesses = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
    const results: SimulationResult[] = [];
    const ganttChart: GanttEntry[] = [];
    const executionSteps: string[] = [];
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

  private static calculateMetrics(results: SimulationResult[], ganttChart: GanttEntry[], executionSteps: string[]): SimulationOutput {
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
