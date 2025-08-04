import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { simulationRequestSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Run simulation
  app.post("/api/simulation", async (req, res) => {
    try {
      const request = simulationRequestSchema.parse(req.body);
      const result = await storage.runSimulation(request);
      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input", errors: error.errors });
      } else {
        res.status(500).json({ message: error instanceof Error ? error.message : "Internal server error" });
      }
    }
  });

  // Compare all algorithms
  app.post("/api/simulation/compare", async (req, res) => {
    try {
      const { processes } = req.body;
      
      if (!Array.isArray(processes)) {
        return res.status(400).json({ message: "Processes must be an array" });
      }

      const result = await storage.compareAlgorithms(processes);
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error.message : "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
