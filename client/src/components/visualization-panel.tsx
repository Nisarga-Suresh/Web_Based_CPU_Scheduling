import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProcessInput, SimulationOutput } from "@shared/schema";
import { Play, SkipForward, Info } from "lucide-react";
import { GanttChart } from "./gantt-chart";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface VisualizationPanelProps {
  processes: ProcessInput[];
  selectedAlgorithm: "fcfs" | "sjf" | "sjf_preemptive" | "rr" | "priority" | "priority_preemptive";
  timeQuantum: number;
  simulationResult: SimulationOutput | null;
  isRunning: boolean;
  onSimulationResult: (result: SimulationOutput) => void;
  onRunningChange: (running: boolean) => void;
}

const algorithmDescriptions = {
  fcfs: "Processes are executed in the order they arrive in the ready queue. No preemption occurs.",
  sjf: "The process with the shortest burst time is selected for execution next. Non-preemptive scheduling.",
  sjf_preemptive: "The process with the shortest remaining time is selected. Can preempt currently running process (SRTF).",
  rr: "Each process gets a fixed time slice (quantum) and processes are executed in a circular queue fashion.",
  priority: "Processes are selected based on their priority levels. Lower numbers indicate higher priority. Non-preemptive.",
  priority_preemptive: "Processes are selected based on priority levels. Higher priority processes can preempt lower priority ones.",
};

const algorithmNames = {
  fcfs: "First Come First Serve (FCFS)",
  sjf: "Shortest Job First (SJF)",
  sjf_preemptive: "Shortest Remaining Time First (SRTF)",
  rr: "Round Robin (RR)",
  priority: "Priority Scheduling",
  priority_preemptive: "Priority Scheduling (Preemptive)",
};

export function VisualizationPanel({
  processes,
  selectedAlgorithm,
  timeQuantum,
  simulationResult,
  isRunning,
  onSimulationResult,
  onRunningChange,
}: VisualizationPanelProps) {
  const { toast } = useToast();

  const runSimulationMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/simulation", {
        algorithm: selectedAlgorithm,
        timeQuantum: selectedAlgorithm === "rr" ? timeQuantum : undefined,
        processes,
      });
      return response.json();
    },
    onSuccess: (result: SimulationOutput) => {
      onSimulationResult(result);
      onRunningChange(false);
      toast({
        title: "Simulation Complete",
        description: `${algorithmNames[selectedAlgorithm]} simulation completed successfully`,
      });
    },
    onError: (error) => {
      onRunningChange(false);
      toast({
        title: "Simulation Error",
        description: error.message || "Failed to run simulation",
        variant: "destructive",
      });
    },
  });

  const handleRunSimulation = () => {
    if (processes.length === 0) {
      toast({
        title: "No Processes",
        description: "Please add at least one process to run the simulation",
        variant: "destructive",
      });
      return;
    }

    onRunningChange(true);
    runSimulationMutation.mutate();
  };

  const getQueueStatus = () => {
    if (!simulationResult) {
      return {
        ready: processes.map(p => p.processId),
        running: null,
        completed: [],
      };
    }

    // For simplicity, show final state
    return {
      ready: [],
      running: null,
      completed: simulationResult.results.map(r => r.processId),
    };
  };

  const queueStatus = getQueueStatus();

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Algorithm Visualization</h2>
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              size="sm"
              disabled={processes.length === 0 || isRunning}
            >
              <SkipForward className="h-4 w-4 mr-1" />
              Step
            </Button>
            <Button
              onClick={handleRunSimulation}
              disabled={processes.length === 0 || isRunning}
              className="bg-primary hover:bg-blue-700"
            >
              <Play className="h-4 w-4 mr-2" />
              {isRunning ? "Running..." : "Run Simulation"}
            </Button>
          </div>
        </div>

        {/* Algorithm Description */}
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="font-medium text-blue-900 mb-2">
            <Info className="inline h-4 w-4 mr-2" />
            {algorithmNames[selectedAlgorithm]}
          </h3>
          <p className="text-sm text-blue-800">
            {algorithmDescriptions[selectedAlgorithm]}
          </p>
        </div>

        {/* Gantt Chart Visualization */}
        <div className="mb-6">
          <h3 className="font-medium text-gray-900 mb-3">Gantt Chart</h3>
          <GanttChart simulationResult={simulationResult} processes={processes} />
        </div>

        {/* Process Queue Status */}
        <div className="mb-6">
          <h3 className="font-medium text-gray-900 mb-3">Queue Status</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <h4 className="font-medium text-yellow-900 mb-2">
                <span className="inline-block w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                Ready Queue
              </h4>
              <div className="text-sm text-yellow-800">
                {queueStatus.ready.length > 0 ? queueStatus.ready.join(", ") : "Empty"}
              </div>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <h4 className="font-medium text-green-900 mb-2">
                <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                Running
              </h4>
              <div className="text-sm text-green-800">
                {queueStatus.running || "None"}
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <h4 className="font-medium text-gray-900 mb-2">
                <span className="inline-block w-2 h-2 bg-gray-500 rounded-full mr-2"></span>
                Completed
              </h4>
              <div className="text-sm text-gray-600">
                {queueStatus.completed.length > 0 ? queueStatus.completed.join(", ") : "None"}
              </div>
            </div>
          </div>
        </div>

        {/* Execution Timeline */}
        <div>
          <h3 className="font-medium text-gray-900 mb-3">Execution Timeline</h3>
          <div className="bg-gray-50 rounded-lg p-4 max-h-40 overflow-y-auto">
            {simulationResult?.executionSteps ? (
              <div className="space-y-2 text-sm">
                {simulationResult.executionSteps.map((step, index) => (
                  <div key={index} className="flex items-center space-x-3 text-gray-700">
                    <span className="text-blue-600 font-mono">
                      {step.split(":")[0]}:
                    </span>
                    <span>{step.split(":").slice(1).join(":").trim()}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-gray-500">
                <p>No simulation results yet</p>
                <p className="text-xs mt-1">Run a simulation to see the execution timeline</p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
