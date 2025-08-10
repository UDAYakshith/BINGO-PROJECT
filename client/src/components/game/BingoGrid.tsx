import { useGame } from "@/hooks/use-game";
import { DropZone } from "./DropZone";
import { Star } from "lucide-react";

interface BingoGridProps {
  isSetupMode?: boolean;
  onCellClick?: (index: number) => void;
}

export function BingoGrid({ isSetupMode = false, onCellClick }: BingoGridProps) {
  const { state } = useGame();

  const handleCellClick = (index: number) => {
    if (!isSetupMode && onCellClick) {
      onCellClick(index);
    }
  };

  return (
    <div className="space-y-4">
      {/* BINGO Header */}
      <div className="grid grid-cols-5 gap-2">
        {["B", "I", "N", "G", "O"].map((letter, index) => (
          <div 
            key={letter} 
            className="text-center font-bold text-lg text-primary p-2"
            data-testid={`bingo-header-${letter.toLowerCase()}`}
          >
            {letter}
          </div>
        ))}
      </div>

      {/* Game Grid */}
      <div className="grid grid-cols-5 gap-2" data-testid="bingo-grid">
        {state.playerGrid.map((value, index) => {
          if (isSetupMode) {
            return (
              <DropZone
                key={index}
                index={index}
                value={value}
              />
            );
          }

          const isSelected = state.selectedCells.includes(index);
          
          return (
            <button
              key={index}
              onClick={() => handleCellClick(index)}
              className={`w-16 h-16 border-2 rounded-xl flex items-center justify-center text-lg font-bold transition-all hover:bg-gray-50 dark:hover:bg-gray-600 ${
                isSelected 
                  ? "bg-red-100 dark:bg-red-900 border-red-500 strike-through" 
                  : "bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
              }`}
              data-testid={`bingo-cell-${index}`}
              data-cell-value={value}
            >
              {value}
            </button>
          );
        })}
      </div>
    </div>
  );
}
