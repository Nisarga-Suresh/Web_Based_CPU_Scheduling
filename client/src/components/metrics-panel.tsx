import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ProcessInput, SimulationOutput } from "@shared/schema";
import { BarChart3, X } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface MetricsPanelProps {
  processes: ProcessInput[];
  simulationResult: SimulationOutput | null;
}

export function MetricsPanel({ processes, simulationResult }: MetricsPanelProps) {
  const [showComparison, setShowComparison] = useState(false);
  const [comparisonResults, setComparisonResults] = useState<Record<string, SimulationOutput> | null>(null);
  const { toast } = useToast();

  const compareAlgorithmsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/simulation/compare", { processes });
      return response.json();
    },
    onSuccess: (results) => {
      setComparisonResults(results);
      setShowComparison(true);
    },
    onError: (error) => {
      toast({
        title: "Comparison Error",
        description: error.message || "Failed to compare algorithms",
        variant: "destructive",
      });
    },
  });

  const handleCompareAlgorithms = () => {
    if (processes.length === 0) {
      toast({
        title: "No Processes",
        description: "Please add processes to compare algorithms",
        variant: "destructive",
      });
      return;
    }
    compareAlgorithmsMutation.mutate();
  };

  const algorithmNames = {
    fcfs: "FCFS",
    sjf: "SJF",
    sjf_preemptive: "SRTF",
    rr: "Round Robin",
    priority: "Priority",
    priority_preemptive: "Priority (Preemptive)",
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Process Metrics Table */}
      <Card>
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Process Metrics</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-2 font-medium text-gray-700">Process</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-700">AT</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-700">BT</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-700">CT</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-700">TAT</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-700">WT</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-700">RT</th>
                </tr>
              </thead>
              <tbody>
                {simulationResult ? (
                  simulationResult.results.map((result) => (
                    <tr key={result.processId} className="border-b border-gray-100">
                      <td className="py-3 px-2 font-medium text-gray-900">{result.processId}</td>
                      <td className="py-3 px-2 text-gray-600">{result.arrivalTime}</td>
                      <td className="py-3 px-2 text-gray-600">{result.burstTime}</td>
                      <td className="py-3 px-2 text-gray-600">{result.completionTime}</td>
                      <td className="py-3 px-2 text-gray-600">{result.turnaroundTime}</td>
                      <td className="py-3 px-2 text-gray-600">{result.waitingTime}</td>
                      <td className="py-3 px-2 text-gray-600">{result.responseTime}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-500">
                      No simulation results available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4 text-xs text-gray-500">
            <p>AT: Arrival Time, BT: Burst Time, CT: Completion Time</p>
            <p>TAT: Turnaround Time, WT: Waiting Time, RT: Response Time</p>
          </div>
        </CardContent>
      </Card>

      {/* Performance Summary */}
      <Card>
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Performance Summary</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-2xl font-bold text-blue-900">
                {simulationResult ? simulationResult.averageTurnaroundTime : "--"}
              </div>
              <div className="text-sm text-blue-700">Avg Turnaround Time</div>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="text-2xl font-bold text-green-900">
                {simulationResult ? simulationResult.averageWaitingTime : "--"}
              </div>
              <div className="text-sm text-green-700">Avg Waiting Time</div>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
              <div className="text-2xl font-bold text-orange-900">
                {simulationResult ? simulationResult.averageResponseTime : "--"}
              </div>
              <div className="text-sm text-orange-700">Avg Response Time</div>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <div className="text-2xl font-bold text-purple-900">
                {simulationResult ? `${simulationResult.cpuUtilization}%` : "--"}
              </div>
              <div className="text-sm text-purple-700">CPU Utilization</div>
            </div>
          </div>

          {/* Algorithm Comparison */}
          <div className="mt-6">
            <h3 className="font-medium text-gray-900 mb-3">Algorithm Comparison</h3>
            <Button
              onClick={handleCompareAlgorithms}
              disabled={processes.length === 0 || compareAlgorithmsMutation.isPending}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700"
              variant="outline"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              {compareAlgorithmsMutation.isPending ? "Comparing..." : "Compare All Algorithms"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Comparison Modal */}
      <Dialog open={showComparison} onOpenChange={setShowComparison}>
        <DialogContent className="max-w-4xl max-h-screen overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              Algorithm Comparison
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowComparison(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          {comparisonResults && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Algorithm</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Avg TAT</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Avg WT</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Avg RT</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">CPU Util.</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(comparisonResults).map(([algorithm, result]) => {
                    const isBest = {
                      tat: result.averageTurnaroundTime === Math.min(...Object.values(comparisonResults).map(r => r.averageTurnaroundTime)),
                      wt: result.averageWaitingTime === Math.min(...Object.values(comparisonResults).map(r => r.averageWaitingTime)),
                      rt: result.averageResponseTime === Math.min(...Object.values(comparisonResults).map(r => r.averageResponseTime)),
                      cpu: result.cpuUtilization === Math.max(...Object.values(comparisonResults).map(r => r.cpuUtilization)),
                    };

                    return (
                      <tr
                        key={algorithm}
                        className={`border-b border-gray-100 ${
                          Object.values(isBest).some(Boolean) ? "bg-green-50" : ""
                        }`}
                      >
                        <td className="py-3 px-4 font-medium text-gray-900">
                          {algorithmNames[algorithm as keyof typeof algorithmNames]}
                        </td>
                        <td className={`py-3 px-4 ${isBest.tat ? "font-bold text-green-700" : "text-gray-600"}`}>
                          {result.averageTurnaroundTime}
                        </td>
                        <td className={`py-3 px-4 ${isBest.wt ? "font-bold text-green-700" : "text-gray-600"}`}>
                          {result.averageWaitingTime}
                        </td>
                        <td className={`py-3 px-4 ${isBest.rt ? "font-bold text-green-700" : "text-gray-600"}`}>
                          {result.averageResponseTime}
                        </td>
                        <td className={`py-3 px-4 ${isBest.cpu ? "font-bold text-green-700" : "text-gray-600"}`}>
                          {result.cpuUtilization}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
