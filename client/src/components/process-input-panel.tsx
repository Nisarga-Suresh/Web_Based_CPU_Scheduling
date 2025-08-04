import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Plus, X } from "lucide-react";
import { ProcessInput } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface ProcessInputPanelProps {
  processes: ProcessInput[];
  selectedAlgorithm: "fcfs" | "sjf" | "sjf_preemptive" | "rr" | "priority" | "priority_preemptive";
  timeQuantum: number;
  onAddProcess: (process: ProcessInput) => void;
  onRemoveProcess: (index: number) => void;
  onClearAll: () => void;
  onAlgorithmChange: (algorithm: "fcfs" | "sjf" | "sjf_preemptive" | "rr" | "priority" | "priority_preemptive") => void;
  onTimeQuantumChange: (quantum: number) => void;
}

export function ProcessInputPanel({
  processes,
  selectedAlgorithm,
  timeQuantum,
  onAddProcess,
  onRemoveProcess,
  onClearAll,
  onAlgorithmChange,
  onTimeQuantumChange,
}: ProcessInputPanelProps) {
  const [newProcess, setNewProcess] = useState({
    processId: "",
    arrivalTime: 0,
    burstTime: 1,
    priority: 1,
  });
  const { toast } = useToast();

  const handleAddProcess = () => {
    if (!newProcess.processId.trim()) {
      toast({
        title: "Validation Error",
        description: "Process ID is required",
        variant: "destructive",
      });
      return;
    }

    if (processes.some(p => p.processId === newProcess.processId)) {
      toast({
        title: "Validation Error",
        description: "Process ID must be unique",
        variant: "destructive",
      });
      return;
    }

    const processToAdd: ProcessInput = {
      processId: newProcess.processId,
      arrivalTime: newProcess.arrivalTime,
      burstTime: newProcess.burstTime,
      ...((selectedAlgorithm === "priority" || selectedAlgorithm === "priority_preemptive") && { priority: newProcess.priority }),
    };

    onAddProcess(processToAdd);
    setNewProcess({
      processId: "",
      arrivalTime: 0,
      burstTime: 1,
      priority: 1,
    });
    
    toast({
      title: "Process Added",
      description: `Process ${processToAdd.processId} has been added`,
    });
  };

  const getProcessColor = (index: number) => {
    const colors = ["bg-blue-500", "bg-green-500", "bg-orange-500", "bg-purple-500", "bg-red-500", "bg-yellow-500"];
    return colors[index % colors.length];
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Process Configuration</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Clear All
          </Button>
        </div>

        {/* Algorithm Selection */}
        <div className="mb-6">
          <Label className="text-sm font-medium text-gray-700 mb-2">Scheduling Algorithm</Label>
          <Select value={selectedAlgorithm} onValueChange={onAlgorithmChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="fcfs">First Come First Serve (FCFS)</SelectItem>
              <SelectItem value="sjf">Shortest Job First (SJF) - Non-preemptive</SelectItem>
              <SelectItem value="sjf_preemptive">Shortest Remaining Time First (SRTF) - Preemptive</SelectItem>
              <SelectItem value="rr">Round Robin (RR)</SelectItem>
              <SelectItem value="priority">Priority Scheduling - Non-preemptive</SelectItem>
              <SelectItem value="priority_preemptive">Priority Scheduling - Preemptive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Time Quantum for Round Robin */}
        {selectedAlgorithm === "rr" && (
          <div className="mb-6">
            <Label className="text-sm font-medium text-gray-700 mb-2">Time Quantum</Label>
            <Input
              type="number"
              value={timeQuantum}
              onChange={(e) => onTimeQuantumChange(Number(e.target.value))}
              min="1"
            />
          </div>
        )}

        {/* Process Input Form */}
        <div className="space-y-4 mb-6">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-1">Process ID</Label>
              <Input
                value={newProcess.processId}
                onChange={(e) => setNewProcess(prev => ({ ...prev, processId: e.target.value }))}
                placeholder="P1"
              />
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-1">Arrival Time</Label>
              <Input
                type="number"
                value={newProcess.arrivalTime}
                onChange={(e) => setNewProcess(prev => ({ ...prev, arrivalTime: Number(e.target.value) }))}
                min="0"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-1">Burst Time</Label>
              <Input
                type="number"
                value={newProcess.burstTime}
                onChange={(e) => setNewProcess(prev => ({ ...prev, burstTime: Number(e.target.value) }))}
                min="1"
              />
            </div>
            {(selectedAlgorithm === "priority" || selectedAlgorithm === "priority_preemptive") && (
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-1">Priority</Label>
                <Input
                  type="number"
                  value={newProcess.priority}
                  onChange={(e) => setNewProcess(prev => ({ ...prev, priority: Number(e.target.value) }))}
                  min="1"
                />
              </div>
            )}
          </div>
        </div>

        <Button onClick={handleAddProcess} className="w-full">
          <Plus className="h-4 w-4 mr-2" />
          Add Process
        </Button>

        {/* Process List */}
        <div className="mt-6">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Added Processes</h3>
          <div className="space-y-2">
            {processes.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No processes added yet</p>
                <p className="text-xs mt-1">Add processes to start simulation</p>
              </div>
            ) : (
              processes.map((process, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 ${getProcessColor(index)} rounded-full`} />
                    <div>
                      <span className="font-medium text-gray-900">{process.processId}</span>
                      <div className="text-xs text-gray-500">
                        AT: {process.arrivalTime}, BT: {process.burstTime}
                        {(selectedAlgorithm === "priority" || selectedAlgorithm === "priority_preemptive") && process.priority && `, Priority: ${process.priority}`}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemoveProcess(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
