import { useState } from "react";
import { ProcessInputPanel } from "@/components/process-input-panel";
import { VisualizationPanel } from "@/components/visualization-panel";
import { MetricsPanel } from "@/components/metrics-panel";
import { ProcessInput, SimulationOutput } from "@shared/schema";
import { Cpu, Download, HelpCircle } from "lucide-react";

export default function Home() {
  const [processes, setProcesses] = useState<ProcessInput[]>([]);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<"fcfs" | "sjf" | "sjf_preemptive" | "rr" | "priority" | "priority_preemptive">("fcfs");
  const [timeQuantum, setTimeQuantum] = useState(2);
  const [simulationResult, setSimulationResult] = useState<SimulationOutput | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const addProcess = (process: ProcessInput) => {
    setProcesses(prev => [...prev, process]);
  };

  const removeProcess = (index: number) => {
    setProcesses(prev => prev.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    setProcesses([]);
    setSimulationResult(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-primary text-white p-2 rounded-lg">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">CPU Scheduling Simulator</h1>
                <p className="text-sm text-gray-500">Interactive Algorithm Visualization</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button className="text-gray-600 hover:text-primary transition-colors">
                <Download className="h-5 w-5" />
              </button>
              <button className="text-gray-600 hover:text-primary transition-colors">
                <HelpCircle className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4">
            <ProcessInputPanel
              processes={processes}
              selectedAlgorithm={selectedAlgorithm}
              timeQuantum={timeQuantum}
              onAddProcess={addProcess}
              onRemoveProcess={removeProcess}
              onClearAll={clearAll}
              onAlgorithmChange={setSelectedAlgorithm}
              onTimeQuantumChange={setTimeQuantum}
            />
          </div>

          <div className="lg:col-span-8">
            <VisualizationPanel
              processes={processes}
              selectedAlgorithm={selectedAlgorithm}
              timeQuantum={timeQuantum}
              simulationResult={simulationResult}
              isRunning={isRunning}
              onSimulationResult={setSimulationResult}
              onRunningChange={setIsRunning}
            />
          </div>
        </div>

        <div className="mt-6">
          <MetricsPanel
            processes={processes}
            simulationResult={simulationResult}
          />
        </div>
      </div>
    </div>
  );
}
