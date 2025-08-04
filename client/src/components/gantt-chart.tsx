import { ProcessInput, SimulationOutput } from "@shared/schema";

interface GanttChartProps {
  simulationResult: SimulationOutput | null;
  processes: ProcessInput[];
}

export function GanttChart({ simulationResult, processes }: GanttChartProps) {
  if (!simulationResult || simulationResult.ganttChart.length === 0) {
    return (
      <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 min-h-32 flex items-center justify-center">
        <div className="text-center text-gray-500">
          <p>No simulation data available</p>
          <p className="text-xs mt-1">Run a simulation to see the Gantt chart</p>
        </div>
      </div>
    );
  }

  const { ganttChart } = simulationResult;
  const maxTime = ganttChart[ganttChart.length - 1]?.endTime || 0;
  
  const getProcessColor = (processId: string) => {
    const processIndex = processes.findIndex(p => p.processId === processId);
    const colors = [
      "bg-blue-500",
      "bg-green-500",
      "bg-orange-500",
      "bg-purple-500",
      "bg-red-500",
      "bg-yellow-500",
      "bg-pink-500",
      "bg-indigo-500",
    ];
    return colors[processIndex % colors.length] || "bg-gray-500";
  };

  const timeMarks = [];
  const interval = Math.max(1, Math.ceil(maxTime / 10));
  for (let i = 0; i <= maxTime; i += interval) {
    timeMarks.push(i);
  }

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
      {/* Gantt Chart Bars */}
      <div className="mb-4">
        <div className="flex items-center space-x-1 min-h-12">
          {ganttChart.map((entry, index) => {
            const width = ((entry.endTime - entry.startTime) / maxTime) * 100;
            const leftOffset = (entry.startTime / maxTime) * 100;
            
            return (
              <div
                key={index}
                className={`${getProcessColor(entry.processId)} text-white px-2 py-2 text-sm font-medium rounded relative flex items-center justify-center`}
                style={{
                  width: `${width}%`,
                  minWidth: '40px',
                  marginLeft: index === 0 ? `${leftOffset}%` : '0',
                }}
                title={`${entry.processId}: ${entry.startTime}-${entry.endTime}`}
              >
                {entry.processId}
              </div>
            );
          })}
        </div>
      </div>

      {/* Time Scale */}
      <div className="flex justify-between items-center text-xs text-gray-600 border-t pt-2">
        {timeMarks.map((time, index) => (
          <span key={index} className="text-center">
            {time}
          </span>
        ))}
      </div>

      {/* Process Legend */}
      <div className="mt-4 flex flex-wrap gap-2">
        {processes.map((process, index) => (
          <div key={process.processId} className="flex items-center space-x-2">
            <div className={`w-3 h-3 ${getProcessColor(process.processId)} rounded`} />
            <span className="text-xs text-gray-700">
              {process.processId} (AT: {process.arrivalTime}, BT: {process.burstTime})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
