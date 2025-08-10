import { useEffect } from "react";
import { Clock } from "lucide-react";
import { useGame } from "@/hooks/use-game";

interface GameTimerProps {
  onTimeUp?: () => void;
}

export function GameTimer({ onTimeUp }: GameTimerProps) {
  const { state, dispatch } = useGame();

  useEffect(() => {
    if (state.timeLeft <= 0) {
      onTimeUp?.();
      return;
    }

    const timer = setInterval(() => {
      dispatch({ type: "SET_TIMER", time: state.timeLeft - 1 });
    }, 1000);

    return () => clearInterval(timer);
  }, [state.timeLeft, dispatch, onTimeUp]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center space-x-2 bg-warning/10 text-warning px-4 py-2 rounded-2xl">
      <Clock className="h-4 w-4" />
      <span className="font-bold text-lg" data-testid="game-timer">
        {formatTime(state.timeLeft)}
      </span>
    </div>
  );
}
