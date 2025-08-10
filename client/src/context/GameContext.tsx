import { createContext, useContext, useReducer } from "react";

export interface GameState {
  currentGame: string | null;
  gameMode: "online" | "bluetooth" | "practice";
  playerGrid: (number | null)[];
  availableNumbers: number[];
  playerStrikes: boolean[]; // Track which cells are struck on player grid
  opponentStrikes: boolean[]; // Track which cells are struck on opponent grid
  bingoLines: string[];
  timeLeft: number;
  gameStatus: "waiting" | "setup" | "playing" | "finished";
  score: number;
  selectedNumber: number | null;
  calledNumbers: number[];
  currentTurn: "player" | "opponent";
  opponent: {
    name: string;
    score: number;
    bingoLines: string[];
    grid: (number | null)[];
  } | null;
}

type GameAction = 
  | { type: "SET_GAME"; gameId: string; mode: "online" | "bluetooth" | "practice" }
  | { type: "UPDATE_GRID"; index: number; value: number }
  | { type: "SET_TIMER"; time: number }
  | { type: "SET_STATUS"; status: GameState["gameStatus"] }
  | { type: "AUTO_FILL" }
  | { type: "SELECT_NUMBER"; number: number | null }
  | { type: "PLACE_SELECTED_NUMBER"; index: number }
  | { type: "UNDO_PLACEMENT"; index: number }
  | { type: "CALL_NUMBER"; number: number; caller: "player" | "opponent" }
  | { type: "ADD_BINGO_LINE"; line: string; player: "player" | "opponent" }
  | { type: "SWITCH_TURN" }
  | { type: "INITIALIZE_BOT" }
  | { type: "BOT_MOVE" }
  | { type: "RESET_GAME" };

const initialState: GameState = {
  currentGame: null,
  gameMode: "online",
  playerGrid: Array(25).fill(null),
  availableNumbers: Array.from({ length: 25 }, (_, i) => i + 1),
  playerStrikes: Array(25).fill(false),
  opponentStrikes: Array(25).fill(false),
  bingoLines: [],
  timeLeft: 60,
  gameStatus: "waiting",
  score: 0,
  selectedNumber: 1, // Auto-select first number
  calledNumbers: [],
  currentTurn: "player",
  opponent: null,
};

// Utility function to check for BINGO lines
function checkForBingoLines(strikes: boolean[]): number[] {
  const winningLines: number[] = [];
  
  // Check rows (0-4)
  for (let row = 0; row < 5; row++) {
    const rowIndices = Array.from({ length: 5 }, (_, col) => row * 5 + col);
    if (rowIndices.every(i => strikes[i])) {
      winningLines.push(row);
    }
  }
  
  // Check columns (5-9)
  for (let col = 0; col < 5; col++) {
    const colIndices = Array.from({ length: 5 }, (_, row) => row * 5 + col);
    if (colIndices.every(i => strikes[i])) {
      winningLines.push(5 + col);
    }
  }
  
  // Check diagonals (10, 11)
  const diagonal1 = [0, 6, 12, 18, 24];
  const diagonal2 = [4, 8, 12, 16, 20];
  
  if (diagonal1.every(i => strikes[i])) {
    winningLines.push(10);
  }
  if (diagonal2.every(i => strikes[i])) {
    winningLines.push(11);
  }
  
  return winningLines;
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "SET_GAME":
      return { 
        ...state, 
        currentGame: action.gameId,
        gameMode: action.mode,
        opponent: action.mode === "practice" ? {
          name: "BINGO Bot",
          score: 0,
          bingoLines: [],
          grid: Array(25).fill(null),
        } : null
      };
    
    case "UPDATE_GRID":
      const newGrid = [...state.playerGrid];
      const newAvailable = [...state.availableNumbers];
      
      // Remove old value from available if exists
      const oldValue = newGrid[action.index];
      if (oldValue !== null && typeof oldValue === 'number') {
        newAvailable.push(oldValue);
      }
      
      // Set new value and remove from available
      newGrid[action.index] = action.value;
      const valueIndex = newAvailable.indexOf(action.value);
      if (valueIndex > -1) {
        newAvailable.splice(valueIndex, 1);
      }
      
      return {
        ...state,
        playerGrid: newGrid,
        availableNumbers: newAvailable.sort((a, b) => a - b),
      };
    
    case "CALL_NUMBER":
      // When a number is called, strike it on both players' grids if present
      const newCalledNumbers = [...state.calledNumbers, action.number];
      const newPlayerStrikes = [...state.playerStrikes];
      const newOpponentStrikes = [...state.opponentStrikes];
      
      // Find and strike the number on player's grid
      state.playerGrid.forEach((cellValue, index) => {
        if (cellValue === action.number) {
          newPlayerStrikes[index] = true;
        }
      });
      
      // Find and strike the number on opponent's grid (if opponent exists)
      if (state.opponent) {
        state.opponent.grid.forEach((cellValue, index) => {
          if (cellValue === action.number) {
            newOpponentStrikes[index] = true;
          }
        });
      }
      
      // Check for new BINGO lines after striking
      const playerCompletedLines = checkForBingoLines(newPlayerStrikes);
      const opponentCompletedLines = state.opponent ? checkForBingoLines(newOpponentStrikes) : [];
      
      let updatedState = {
        ...state,
        calledNumbers: newCalledNumbers,
        playerStrikes: newPlayerStrikes,
        opponentStrikes: newOpponentStrikes,
        currentTurn: (state.currentTurn === "player" ? "opponent" : "player") as "player" | "opponent"
      };
      
      // Update player BINGO lines if new ones completed
      if (playerCompletedLines.length > state.bingoLines.length) {
        updatedState.bingoLines = playerCompletedLines.map(() => "BINGO").slice(0, playerCompletedLines.length);
      }
      
      // Update opponent BINGO lines if new ones completed
      if (state.opponent && opponentCompletedLines.length > state.opponent.bingoLines.length) {
        updatedState.opponent = {
          ...state.opponent,
          bingoLines: opponentCompletedLines.map(() => "BINGO").slice(0, opponentCompletedLines.length)
        };
      }
      
      return updatedState;
      

    
    case "SET_TIMER":
      return { ...state, timeLeft: action.time };
    
    case "SET_STATUS":
      return { ...state, gameStatus: action.status };
    
    case "AUTO_FILL":
      const gridCopy = [...state.playerGrid];
      const availableCopy = [...state.availableNumbers].sort((a, b) => a - b);
      
      // Fill empty slots left to right with remaining numbers
      let currentIndex = 0;
      for (let i = 0; i < gridCopy.length; i++) {
        if (gridCopy[i] === null && currentIndex < availableCopy.length) {
          gridCopy[i] = availableCopy[currentIndex];
          currentIndex++;
        }
      }
      
      return {
        ...state,
        playerGrid: gridCopy,
        availableNumbers: availableCopy.slice(currentIndex),
      };
    
    case "ADD_BINGO_LINE":
      if (action.player === "player") {
        return {
          ...state,
          bingoLines: [...state.bingoLines, action.line],
          score: state.score + 500,
        };
      } else if (state.opponent) {
        // Update opponent's bingo lines
        return {
          ...state,
          opponent: {
            ...state.opponent,
            bingoLines: [...state.opponent.bingoLines, action.line],
          }
        };
      }
      return state;
    
    case "SWITCH_TURN":
      return {
        ...state,
        currentTurn: state.currentTurn === "player" ? "opponent" : "player"
      };
    
    case "SELECT_NUMBER":
      return {
        ...state,
        selectedNumber: action.number,
      };
    
    case "PLACE_SELECTED_NUMBER":
      if (!state.selectedNumber || state.playerGrid[action.index] !== null) {
        return state; // Can't place on occupied cell
      }
      
      const gridAfterPlace = [...state.playerGrid];
      const availableAfterPlace = [...state.availableNumbers];
      
      gridAfterPlace[action.index] = state.selectedNumber;
      const numberIndex = availableAfterPlace.indexOf(state.selectedNumber);
      if (numberIndex > -1) {
        availableAfterPlace.splice(numberIndex, 1);
      }
      
      return {
        ...state,
        playerGrid: gridAfterPlace,
        availableNumbers: availableAfterPlace,
        selectedNumber: availableAfterPlace.length > 0 ? availableAfterPlace[0] : null, // Auto-select next number
      };
    
    case "UNDO_PLACEMENT":
      const cellValue = state.playerGrid[action.index];
      if (cellValue === null || typeof cellValue !== 'number') {
        return state; // Nothing to undo
      }
      
      const undoGrid = [...state.playerGrid];
      const undoAvailable = [...state.availableNumbers];
      
      undoGrid[action.index] = null;
      undoAvailable.push(cellValue);
      undoAvailable.sort((a, b) => a - b);
      
      return {
        ...state,
        playerGrid: undoGrid,
        availableNumbers: undoAvailable,
        selectedNumber: state.selectedNumber || undoAvailable[0], // Select first available if none selected
      };
    


    case "INITIALIZE_BOT":
      if (state.gameMode !== "practice") return state;
      
      // Generate random grid for bot
      const botNumbers = Array.from({ length: 25 }, (_, i) => i + 1);
      const shuffledNumbers = botNumbers.sort(() => Math.random() - 0.5);
      const botGrid = shuffledNumbers;
      
      return {
        ...state,
        opponent: state.opponent ? {
          ...state.opponent,
          grid: botGrid,
        } : null,
        playerStrikes: Array(25).fill(false),
        opponentStrikes: Array(25).fill(false),
        currentTurn: "player"
      };

    case "BOT_MOVE":
      if (state.gameMode !== "practice" || !state.opponent) return state;
      
      // Simple bot logic - randomly select called numbers
      const lastCalled = state.calledNumbers[state.calledNumbers.length - 1];
      if (lastCalled && state.opponent.grid.includes(lastCalled)) {
        // Bot found the number and marks it
        return {
          ...state,
          opponent: {
            ...state.opponent,
            score: state.opponent.score + 10,
          },
        };
      }
      
      return state;

    case "RESET_GAME":
      return {
        ...initialState,
      };
    
    default:
      return state;
  }
}

interface GameContextType {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
