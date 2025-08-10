import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useGame } from "@/hooks/use-game";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, Trophy, Clock, Target } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { BingoLineOverlay } from "@/components/game/BingoLineOverlay";

export default function TurnBasedGamePage() {
  const [, navigate] = useLocation();
  const { state, dispatch } = useGame();
  const { toast } = useToast();
  const [showWinModal, setShowWinModal] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  useEffect(() => {
    // Get game mode from URL parameters
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode') as "online" | "bluetooth" | "practice" || "practice";
    
    if (state.gameStatus !== "playing") {
      dispatch({ type: "SET_STATUS", status: "playing" });
    }

    // Bot turn logic for practice mode
    if (state.gameMode === "practice" && state.currentTurn === "opponent" && state.opponent) {
      const timer = setTimeout(() => {
        handleBotMove();
      }, 2000); // Bot takes 2 seconds to "think"
      
      return () => clearTimeout(timer);
    }
  }, [state.currentTurn, state.gameMode, dispatch, state.gameStatus]);

  useEffect(() => {
    // Check for winners after each number call
    checkForWinner();
  }, [state.playerStrikes, state.opponentStrikes]);

  const handleBotMove = () => {
    if (!state.opponent) return;
    
    // Bot calls a random number that hasn't been called yet
    const availableNumbers = Array.from({ length: 25 }, (_, i) => i + 1)
      .filter(num => !state.calledNumbers.includes(num));
    
    if (availableNumbers.length > 0) {
      const randomNumber = availableNumbers[Math.floor(Math.random() * availableNumbers.length)];
      dispatch({ type: "CALL_NUMBER", number: randomNumber, caller: "opponent" });
      
      toast({
        title: `${state.opponent.name} called: ${randomNumber}`,
        description: "Your turn to call a number!",
      });
    }
  };

  const checkForWinner = () => {
    const playerLines = checkBingoLines(state.playerStrikes);
    const opponentLines = state.opponent ? checkBingoLines(state.opponentStrikes) : [];
    
    if (playerLines.length >= 5) {
      setWinner("Player");
      setShowWinModal(true);
      dispatch({ type: "SET_STATUS", status: "finished" });
    } else if (opponentLines.length >= 5) {
      setWinner(state.opponent?.name || "Opponent");
      setShowWinModal(true);
      dispatch({ type: "SET_STATUS", status: "finished" });
    }
  };

  const checkBingoLines = (strikes: boolean[]): number[] => {
    const lines: number[] = [];
    
    // Check rows
    for (let row = 0; row < 5; row++) {
      const rowIndices = Array.from({ length: 5 }, (_, col) => row * 5 + col);
      if (rowIndices.every(i => strikes[i])) {
        lines.push(row);
      }
    }
    
    // Check columns
    for (let col = 0; col < 5; col++) {
      const colIndices = Array.from({ length: 5 }, (_, row) => row * 5 + col);
      if (colIndices.every(i => strikes[i])) {
        lines.push(5 + col);
      }
    }
    
    // Check diagonals
    const diagonal1 = [0, 6, 12, 18, 24];
    const diagonal2 = [4, 8, 12, 16, 20];
    
    if (diagonal1.every(i => strikes[i])) {
      lines.push(10);
    }
    if (diagonal2.every(i => strikes[i])) {
      lines.push(11);
    }
    
    return lines;
  };

  const handleCallNumber = (number: number) => {
    if (state.currentTurn !== "player" || state.calledNumbers.includes(number)) {
      return;
    }
    
    dispatch({ type: "CALL_NUMBER", number, caller: "player" });
    
    toast({
      title: `You called: ${number}`,
      description: state.gameMode === "practice" ? "BINGO Bot's turn!" : "Opponent's turn!",
    });
  };

  const handleExit = () => {
    dispatch({ type: "RESET_GAME" });
    navigate("/lobby");
  };

  const renderGrid = (grid: (number | null)[], strikes: boolean[], title: string, isPlayer = false) => {
    const completedLines = checkBingoLines(strikes);
    
    return (
      <Card className="flex-1">
        <CardContent className="p-4">
          <h3 className="font-bold text-lg mb-3 text-center">{title}</h3>
          <div className="relative inline-block">
            <div className="grid grid-cols-5 gap-2">
              {grid.map((value, index) => (
                <div
                  key={index}
                  className={`
                    w-12 h-12 rounded-lg flex items-center justify-center text-sm font-bold
                    ${strikes[index] 
                      ? 'bg-red-500 text-white shadow-lg transform scale-95' 
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                    }
                    transition-all duration-200 relative
                  `}
                  data-testid={`cell-${index}`}
                >
                  {strikes[index] && (
                    <Target className="h-4 w-4" />
                  )}
                  {!strikes[index] && value && (
                    <span>{value}</span>
                  )}
                </div>
              ))}
            </div>
            {/* BINGO Line Overlay - shows completed patterns */}
            {completedLines.length > 0 && (
              <BingoLineOverlay completedLines={completedLines} gridSize={48} />
            )}
          </div>
          <div className="mt-3 text-center">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              BINGO Lines: <span className={`font-bold ${completedLines.length > 0 ? 'text-green-600 dark:text-green-400' : ''}`}>
                {completedLines.length}/5
              </span>
            </div>
            {completedLines.length >= 5 && (
              <div className="text-lg font-bold text-green-600 dark:text-green-400 animate-bounce">
                🎉 WINNER! 🎉
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  const availableNumbers = Array.from({ length: 25 }, (_, i) => i + 1)
    .filter(num => !state.calledNumbers.includes(num));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <Button
              onClick={handleExit}
              variant="ghost"
              size="sm"
              className="p-2 rounded-xl"
              data-testid="button-exit-game"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-gray-500" />
                <span className="font-semibold text-gray-700 dark:text-gray-300">
                  {state.currentTurn === "player" ? "Your Turn" : `${state.opponent?.name || "Opponent"}'s Turn`}
                </span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-sm text-gray-500 dark:text-gray-400">Called Numbers</div>
              <div className="font-bold text-primary">{state.calledNumbers.length}</div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Game Grids */}
        <div className="flex gap-6 mb-6">
          {renderGrid(state.playerGrid, state.playerStrikes, "Your BINGO Card", true)}
          {state.opponent && renderGrid(state.opponent.grid, state.opponentStrikes, `${state.opponent.name}'s Card`, false)}
        </div>

        {/* Number Calling Interface */}
        <Card>
          <CardContent className="p-6">
            <div className="text-center mb-4">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {state.currentTurn === "player" ? "Call a Number" : "Waiting for Opponent"}
              </h3>
              {state.calledNumbers.length > 0 && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  Last called: <span className="font-bold text-primary">{state.calledNumbers[state.calledNumbers.length - 1]}</span>
                </p>
              )}
            </div>
            
            {state.currentTurn === "player" && (
              <div className="grid grid-cols-5 gap-2 max-w-md mx-auto">
                {availableNumbers.map(number => (
                  <Button
                    key={number}
                    onClick={() => handleCallNumber(number)}
                    variant="outline"
                    className="aspect-square text-lg font-bold hover:bg-primary hover:text-white"
                    data-testid={`button-call-${number}`}
                  >
                    {number}
                  </Button>
                ))}
              </div>
            )}
            
            {state.currentTurn === "opponent" && (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 mx-auto text-gray-400 animate-pulse mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  Waiting for {state.opponent?.name || "opponent"} to call a number...
                </p>
              </div>
            )}
            
            {/* Called Numbers History */}
            {state.calledNumbers.length > 0 && (
              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                <h4 className="font-semibold mb-3 text-gray-900 dark:text-white">Called Numbers:</h4>
                <div className="flex flex-wrap gap-2">
                  {state.calledNumbers.map(num => (
                    <span
                      key={num}
                      className="px-3 py-1 bg-primary text-white rounded-full text-sm font-bold"
                    >
                      {num}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Win Modal */}
      <Dialog open={showWinModal} onOpenChange={setShowWinModal}>
        <DialogContent className="text-center">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-center space-x-2">
              <Trophy className="h-6 w-6 text-yellow-500" />
              <span>Game Over!</span>
            </DialogTitle>
          </DialogHeader>
          <div className="py-6">
            <h2 className="text-2xl font-bold text-primary mb-4">
              {winner === "Player" ? "You Win!" : `${winner} Wins!`}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {winner} completed 5 BINGO lines first!
            </p>
            <div className="flex space-x-4 justify-center">
              <Button onClick={handleExit} variant="outline">
                Return to Lobby
              </Button>
              <Button onClick={() => window.location.reload()}>
                Play Again
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}