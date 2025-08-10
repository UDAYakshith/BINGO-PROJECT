import { useState } from "react";
import { useLocation } from "wouter";
import { useGame } from "@/hooks/use-game";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BingoGrid } from "@/components/game/BingoGrid";
import { BingoProgress } from "@/components/game/BingoProgress";
import { ArrowLeft, Settings, Flag, Trophy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function GameBoardPage() {
  const [, navigate] = useLocation();
  const { state, dispatch } = useGame();
  const { toast } = useToast();
  const [showWinModal, setShowWinModal] = useState(false);

  const handleCellClick = (index: number) => {
    dispatch({ type: "SELECT_CELL", index });
    
    // Check for BINGO after each move
    checkForBingo();
  };

  const checkForBingo = () => {
    const grid = state.playerGrid;
    const selected = state.selectedCells;
    
    // Use selected cells as-is (no center free space)
    const selectedWithFree = [...selected];

    // Check rows
    for (let row = 0; row < 5; row++) {
      const rowIndices = Array.from({ length: 5 }, (_, col) => row * 5 + col);
      if (rowIndices.every(i => selectedWithFree.includes(i))) {
        const bingoLetter = ["B", "I", "N", "G", "O"][state.bingoLines.length];
        if (bingoLetter && !state.bingoLines.includes(bingoLetter)) {
          dispatch({ type: "ADD_BINGO_LINE", line: bingoLetter });
          toast({
            title: `BINGO LINE: ${bingoLetter}`,
            description: `Row ${row + 1} completed!`,
          });
        }
      }
    }

    // Check columns
    for (let col = 0; col < 5; col++) {
      const colIndices = Array.from({ length: 5 }, (_, row) => row * 5 + col);
      if (colIndices.every(i => selectedWithFree.includes(i))) {
        const bingoLetter = ["B", "I", "N", "G", "O"][state.bingoLines.length];
        if (bingoLetter && !state.bingoLines.includes(bingoLetter)) {
          dispatch({ type: "ADD_BINGO_LINE", line: bingoLetter });
          toast({
            title: `BINGO LINE: ${bingoLetter}`,
            description: `Column ${col + 1} completed!`,
          });
        }
      }
    }

    // Check diagonals
    const diagonal1 = [0, 6, 12, 18, 24];
    const diagonal2 = [4, 8, 12, 16, 20];
    
    if (diagonal1.every(i => selectedWithFree.includes(i))) {
      const bingoLetter = ["B", "I", "N", "G", "O"][state.bingoLines.length];
      if (bingoLetter && !state.bingoLines.includes(bingoLetter)) {
        dispatch({ type: "ADD_BINGO_LINE", line: bingoLetter });
        toast({
          title: `BINGO LINE: ${bingoLetter}`,
          description: "Diagonal completed!",
        });
      }
    }
    
    if (diagonal2.every(i => selectedWithFree.includes(i))) {
      const bingoLetter = ["B", "I", "N", "G", "O"][state.bingoLines.length];
      if (bingoLetter && !state.bingoLines.includes(bingoLetter)) {
        dispatch({ type: "ADD_BINGO_LINE", line: bingoLetter });
        toast({
          title: `BINGO LINE: ${bingoLetter}`,
          description: "Diagonal completed!",
        });
      }
    }
  };

  const handleCallBingo = () => {
    if (state.bingoLines.length >= 5) {
      setShowWinModal(true);
    } else {
      toast({
        title: "Not Yet!",
        description: `You need ${5 - state.bingoLines.length} more lines to win.`,
        variant: "destructive",
      });
    }
  };

  const handlePlayAgain = () => {
    setShowWinModal(false);
    dispatch({ type: "RESET_GAME" });
    navigate("/game-setup");
  };

  const handleBackToLobby = () => {
    setShowWinModal(false);
    dispatch({ type: "RESET_GAME" });
    navigate("/lobby");
  };

  const handleForfeit = () => {
    dispatch({ type: "RESET_GAME" });
    navigate("/lobby");
  };

  const handleExit = () => {
    dispatch({ type: "RESET_GAME" });
    navigate("/lobby");
  };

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
            
            <div className="text-center">
              <div className="text-sm text-gray-500 dark:text-gray-400">Practice Mode</div>
              <div className="font-bold text-gray-900 dark:text-white">Solo Play</div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="p-2 rounded-xl"
              data-testid="button-show-settings"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="p-4 space-y-6">
        {/* BINGO Progress */}
        <Card>
          <CardContent className="p-6">
            <BingoProgress />
            
            <div className="flex justify-center mt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary" data-testid="text-player-score">
                  {state.score}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Your Score</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Your BINGO Card */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Your BINGO Card</h3>
            <BingoGrid onCellClick={handleCellClick} />
          </CardContent>
        </Card>

        {/* Game Actions */}
        <div className="flex space-x-4">
          <Button
            onClick={handleForfeit}
            variant="outline"
            className="flex-1 py-4 px-6 rounded-2xl font-semibold transition-all"
            data-testid="button-forfeit-game"
          >
            <Flag className="mr-2 h-4 w-4" />
            Forfeit
          </Button>
          <Button
            onClick={handleCallBingo}
            className={`flex-1 bg-primary hover:bg-primary/90 text-white py-4 px-6 rounded-2xl font-semibold transition-all ${
              state.bingoLines.length >= 5 ? "animate-pulse" : ""
            }`}
            data-testid="button-call-bingo"
          >
            <Trophy className="mr-2 h-4 w-4" />
            Call BINGO!
          </Button>
        </div>
      </div>

      {/* Win Modal */}
      <Dialog open={showWinModal} onOpenChange={setShowWinModal}>
        <DialogContent className="text-center">
          <DialogHeader>
            <div className="w-20 h-20 bg-gradient-to-br from-success to-success/80 rounded-full mx-auto mb-6 flex items-center justify-center">
              <Trophy className="h-8 w-8 text-white" />
            </div>
            <DialogTitle className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              BINGO!
            </DialogTitle>
          </DialogHeader>
          
          <p className="text-gray-600 dark:text-gray-400 mb-4">Congratulations! You won!</p>
          
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-primary mb-1" data-testid="text-final-score">
                {state.score}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Final Score</div>
            </CardContent>
          </Card>
          
          <div className="space-y-3">
            <Button
              onClick={handlePlayAgain}
              className="w-full py-3 px-6 rounded-2xl font-semibold transition-all"
              data-testid="button-play-again"
            >
              Play Again
            </Button>
            <Button
              onClick={handleBackToLobby}
              variant="outline"
              className="w-full py-3 px-6 rounded-2xl font-semibold transition-all"
              data-testid="button-back-to-lobby"
            >
              Back to Lobby
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
