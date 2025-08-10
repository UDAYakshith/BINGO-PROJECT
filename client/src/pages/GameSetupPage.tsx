import { useEffect } from "react";
import { useLocation } from "wouter";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { useGame } from "@/hooks/use-game";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BingoGrid } from "@/components/game/BingoGrid";
import { DraggableNumber } from "@/components/game/DraggableNumber";
import { GameTimer } from "@/components/game/GameTimer";
import { ArrowLeft, Info, Wand2, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function GameSetupPage() {
  const [, navigate] = useLocation();
  const { state, dispatch } = useGame();
  const { toast } = useToast();

  useEffect(() => {
    // Get game mode from URL parameters
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode') as "online" | "bluetooth" | "practice" || "online";
    
    // Initialize game with mode
    dispatch({ type: "SET_GAME", gameId: "setup-" + Date.now(), mode });
    dispatch({ type: "SET_STATUS", status: "setup" });
    dispatch({ type: "SET_TIMER", time: 60 });
    
    // Initialize bot if practice mode
    if (mode === "practice") {
      dispatch({ type: "INITIALIZE_BOT" });
    }
  }, [dispatch]);

  const handleTimeUp = () => {
    dispatch({ type: "AUTO_FILL" });
    toast({
      title: "Time's Up!",
      description: "Auto-filled remaining empty slots.",
    });
  };

  const handleAutoFill = () => {
    dispatch({ type: "AUTO_FILL" });
    toast({
      title: "Grid Auto-Filled",
      description: "Remaining slots filled in ascending order.",
    });
  };

  const handleReadyToPlay = () => {
    const filledCells = state.playerGrid.filter(cell => cell !== null).length;
    
    if (filledCells < 25) { // All 25 cells must be filled
      toast({
        title: "Grid Incomplete",
        description: "Please fill all empty slots before continuing.",
        variant: "destructive",
      });
      return;
    }
    
    dispatch({ type: "SET_STATUS", status: "playing" });
    navigate(`/game-board?mode=${state.gameMode}`);
  };

  const handleExit = () => {
    dispatch({ type: "RESET_GAME" });
    navigate("/lobby");
  };

  const filledCount = state.playerGrid.filter(cell => cell !== null).length;

  return (
    <DndProvider backend={HTML5Backend}>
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
              
              <GameTimer onTimeUp={handleTimeUp} />

              <Button
                variant="ghost"
                size="sm"
                className="p-2 rounded-xl"
                data-testid="button-show-help"
              >
                <Info className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        <div className="p-4 space-y-6">
          {/* Instructions */}
          <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-blue-500 mt-1" />
                <div>
                  <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                    Setup Your BINGO Card
                  </h3>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    {state.gameMode === "practice" ? 
                      "Practice with BINGO Bot! Click empty slots to place numbers. Click filled slots to undo." :
                      "Click empty slots to place numbers automatically. Click filled slots to undo. You have 1 minute!"
                    }
                  </p>
                  {state.selectedNumber && (
                    <div className="mt-2 p-3 bg-green-100 dark:bg-green-900 rounded-lg border border-green-300 dark:border-green-700">
                      <div className="flex items-center justify-center space-x-2">
                        <span className="text-sm font-medium text-green-800 dark:text-green-200">Next Number:</span>
                        <span className="text-2xl font-bold text-green-600 dark:text-green-400">{state.selectedNumber}</span>
                      </div>
                    </div>
                  )}
                  {state.selectedNumber && (
                    <div className="mt-2 p-2 bg-blue-100 dark:bg-blue-800 rounded-lg">
                      <span className="text-xs font-semibold text-blue-800 dark:text-blue-200">
                        Selected: {state.selectedNumber} - Click an empty slot to place it
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* BINGO Grid */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Your BINGO Card</h2>
                <div className="flex items-center space-x-4">
                  {state.gameMode === "practice" && state.opponent && (
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                      <span className="font-semibold">{state.opponent.name}</span> is ready!
                    </div>
                  )}
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Filled:</span>
                    <span className="font-bold text-primary" data-testid="text-filled-count">
                      {filledCount}/25
                    </span>
                  </div>
                </div>
              </div>

              <BingoGrid isSetupMode={true} />
            </CardContent>
          </Card>

          {/* Available Numbers */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Available Numbers</h3>
              <div className="grid grid-cols-5 gap-3">
                {state.availableNumbers.map(number => (
                  <DraggableNumber key={number} number={number} />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex space-x-4">
            <Button
              onClick={handleAutoFill}
              variant="outline"
              className="flex-1 py-4 px-6 rounded-2xl font-semibold transition-all"
              data-testid="button-auto-fill"
            >
              <Wand2 className="mr-2 h-4 w-4" />
              Auto Fill
            </Button>
            <Button
              onClick={handleReadyToPlay}
              className="flex-1 bg-success hover:bg-success/90 text-white py-4 px-6 rounded-2xl font-semibold transition-all"
              data-testid="button-ready-to-play"
            >
              <Check className="mr-2 h-4 w-4" />
              Ready to Play
            </Button>
          </div>
        </div>
      </div>
    </DndProvider>
  );
}
