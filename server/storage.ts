import { type User, type InsertUser, type Game, type InsertGame, type GameParticipant, type InsertGameParticipant } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  createGame(game: InsertGame): Promise<Game>;
  getGame(id: string): Promise<Game | undefined>;
  updateGame(id: string, updates: Partial<Game>): Promise<Game | undefined>;
  getUserGames(userId: string): Promise<Game[]>;
  
  createGameParticipant(participant: InsertGameParticipant): Promise<GameParticipant>;
  getGameParticipants(gameId: string): Promise<GameParticipant[]>;
  updateGameParticipant(id: string, updates: Partial<GameParticipant>): Promise<GameParticipant | undefined>;
  getGameParticipant(gameId: string, userId: string): Promise<GameParticipant | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private games: Map<string, Game> = new Map();
  private gameParticipants: Map<string, GameParticipant> = new Map();

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      photoURL: insertUser.photoURL || null,
      level: 1,
      totalWins: 0,
      highScore: 0,
      winStreak: 0,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async createGame(insertGame: InsertGame): Promise<Game> {
    const id = randomUUID();
    const game: Game = {
      ...insertGame,
      id,
      hostId: insertGame.hostId || null,
      status: "waiting",
      maxPlayers: 2,
      createdAt: new Date(),
      startedAt: null,
      finishedAt: null,
    };
    this.games.set(id, game);
    return game;
  }

  async getGame(id: string): Promise<Game | undefined> {
    return this.games.get(id);
  }

  async updateGame(id: string, updates: Partial<Game>): Promise<Game | undefined> {
    const game = this.games.get(id);
    if (!game) return undefined;
    
    const updatedGame = { ...game, ...updates };
    this.games.set(id, updatedGame);
    return updatedGame;
  }

  async getUserGames(userId: string): Promise<Game[]> {
    return Array.from(this.games.values()).filter(game => game.hostId === userId);
  }

  async createGameParticipant(insertParticipant: InsertGameParticipant): Promise<GameParticipant> {
    const id = randomUUID();
    const participant: GameParticipant = {
      ...insertParticipant,
      id,
      gameId: insertParticipant.gameId || null,
      userId: insertParticipant.userId || null,
      playerGrid: insertParticipant.playerGrid || null,
      selectedCells: [],
      bingoLines: [],
      score: 0,
      isReady: false,
      isWinner: false,
      joinedAt: new Date(),
    };
    this.gameParticipants.set(id, participant);
    return participant;
  }

  async getGameParticipants(gameId: string): Promise<GameParticipant[]> {
    return Array.from(this.gameParticipants.values()).filter(p => p.gameId === gameId);
  }

  async updateGameParticipant(id: string, updates: Partial<GameParticipant>): Promise<GameParticipant | undefined> {
    const participant = this.gameParticipants.get(id);
    if (!participant) return undefined;
    
    const updatedParticipant = { ...participant, ...updates };
    this.gameParticipants.set(id, updatedParticipant);
    return updatedParticipant;
  }

  async getGameParticipant(gameId: string, userId: string): Promise<GameParticipant | undefined> {
    return Array.from(this.gameParticipants.values()).find(p => p.gameId === gameId && p.userId === userId);
  }
}

export const storage = new MemStorage();
