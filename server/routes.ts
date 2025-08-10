import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertUserSchema, insertGameSchema, insertGameParticipantSchema } from "@shared/schema";

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

export async function registerRoutes(app: Express): Promise<Server> {
  // User routes
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.json(existingUser);
      }
      
      const user = await storage.createUser(userData);
      res.json(user);
    } catch (error) {
      res.status(400).json({ error: getErrorMessage(error) });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.put("/api/users/:id", async (req, res) => {
    try {
      const updates = req.body;
      const user = await storage.updateUser(req.params.id, updates);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  // Game routes
  app.post("/api/games", async (req, res) => {
    try {
      const gameData = insertGameSchema.parse(req.body);
      const game = await storage.createGame(gameData);
      res.json(game);
    } catch (error) {
      res.status(400).json({ error: getErrorMessage(error) });
    }
  });

  app.get("/api/games/:id", async (req, res) => {
    try {
      const game = await storage.getGame(req.params.id);
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }
      res.json(game);
    } catch (error) {
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.put("/api/games/:id", async (req, res) => {
    try {
      const updates = req.body;
      const game = await storage.updateGame(req.params.id, updates);
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }
      res.json(game);
    } catch (error) {
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  // Game participant routes
  app.post("/api/games/:gameId/participants", async (req, res) => {
    try {
      const participantData = insertGameParticipantSchema.parse({
        ...req.body,
        gameId: req.params.gameId,
      });
      
      // Check if user is already in this game
      const existing = await storage.getGameParticipant(req.params.gameId, participantData.userId!);
      if (existing) {
        return res.json(existing);
      }
      
      const participant = await storage.createGameParticipant(participantData);
      res.json(participant);
    } catch (error) {
      res.status(400).json({ error: getErrorMessage(error) });
    }
  });

  app.get("/api/games/:gameId/participants", async (req, res) => {
    try {
      const participants = await storage.getGameParticipants(req.params.gameId);
      res.json(participants);
    } catch (error) {
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  app.put("/api/games/:gameId/participants/:participantId", async (req, res) => {
    try {
      const updates = req.body;
      const participant = await storage.updateGameParticipant(req.params.participantId, updates);
      if (!participant) {
        return res.status(404).json({ error: "Participant not found" });
      }
      res.json(participant);
    } catch (error) {
      res.status(500).json({ error: getErrorMessage(error) });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time game updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message);
        
        // Broadcast to all clients in the same game
        if (data.gameId) {
          wss.clients.forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
              client.send(JSON.stringify(data));
            }
          });
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });
  });

  return httpServer;
}
