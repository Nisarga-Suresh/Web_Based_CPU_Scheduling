import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const processes = pgTable("processes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  processId: text("process_id").notNull(),
  arrivalTime: integer("arrival_time").notNull(),
  burstTime: integer("burst_time").notNull(),
  priority: integer("priority"),
});

export const simulations = pgTable("simulations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  algorithm: text("algorithm").notNull(),
  timeQuantum: integer("time_quantum"),
  processes: jsonb("processes").notNull(),
  results: jsonb("results").notNull(),
  createdAt: text("created_at").default(sql`NOW()`),
});

export const insertProcessSchema = createInsertSchema(processes).pick({
  processId: true,
  arrivalTime: true,
  burstTime: true,
  priority: true,
});

export const insertSimulationSchema = createInsertSchema(simulations).pick({
  algorithm: true,
  timeQuantum: true,
  processes: true,
  results: true,
});

export const processInputSchema = z.object({
  processId: z.string().min(1, "Process ID is required"),
  arrivalTime: z.number().min(0, "Arrival time must be 0 or greater"),
  burstTime: z.number().min(1, "Burst time must be at least 1"),
  priority: z.number().min(1, "Priority must be at least 1").optional(),
});

export const simulationRequestSchema = z.object({
  algorithm: z.enum(["fcfs", "sjf", "sjf_preemptive", "rr", "priority", "priority_preemptive"]),
  timeQuantum: z.number().min(1).optional(),
  processes: z.array(processInputSchema),
});

export type InsertProcess = z.infer<typeof insertProcessSchema>;
export type Process = typeof processes.$inferSelect;
export type ProcessInput = z.infer<typeof processInputSchema>;
export type SimulationRequest = z.infer<typeof simulationRequestSchema>;
export type SimulationResult = {
  processId: string;
  arrivalTime: number;
  burstTime: number;
  priority?: number;
  completionTime: number;
  turnaroundTime: number;
  waitingTime: number;
  responseTime: number;
};
export type GanttEntry = {
  processId: string;
  startTime: number;
  endTime: number;
};
export type SimulationOutput = {
  results: SimulationResult[];
  ganttChart: GanttEntry[];
  averageWaitingTime: number;
  averageTurnaroundTime: number;
  averageResponseTime: number;
  cpuUtilization: number;
  executionSteps: string[];
};
