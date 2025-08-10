import { useGame } from "@/hooks/use-game";

export function BingoProgress() {
  const { state } = useGame();
  
  const letters = ["B", "I", "N", "G", "O"];
  const completedLines = state.bingoLines;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">B-I-N-G-O Progress</h2>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {completedLines.length}/5 Complete
        </div>
      </div>
      
      <div className="flex justify-center space-x-4">
        {letters.map((letter, index) => {
          const isCompleted = completedLines.includes(letter);
          return (
            <div key={letter} className="text-center">
              <div 
                className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl mb-2 transition-all ${
                  isCompleted 
                    ? "bg-gradient-to-br from-primary to-primary/80 text-white strike-through" 
                    : "bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-400"
                }`}
                data-testid={`bingo-progress-${letter.toLowerCase()}`}
              >
                {letter}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {isCompleted ? "✓" : "-"}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
