import { useDrag } from "react-dnd";
import { useGame } from "@/hooks/use-game";

interface DraggableNumberProps {
  number: number;
}

export function DraggableNumber({ number }: DraggableNumberProps) {
  const { state, dispatch } = useGame();
  const [{ isDragging }, drag] = useDrag(() => ({
    type: "number",
    item: { number },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }), [number]);

  const getColor = (num: number) => {
    if (num <= 5) return "from-primary to-primary/80";
    if (num <= 10) return "from-secondary to-secondary/80";
    if (num <= 15) return "from-success to-success/80";
    if (num <= 20) return "from-warning to-warning/80";
    return "from-error to-error/80";
  };

  const handleClick = () => {
    // Toggle selection for click-based placement
    const newSelection = state.selectedNumber === number ? null : number;
    dispatch({ type: "SELECT_NUMBER", number: newSelection });
  };

  const isSelected = state.selectedNumber === number;

  return (
    <div
      ref={drag}
      onClick={handleClick}
      className={`w-12 h-12 bg-gradient-to-br ${getColor(number)} text-white rounded-xl flex items-center justify-center font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all cursor-pointer ${
        isDragging ? "opacity-50" : ""
      } ${
        isSelected ? "ring-4 ring-primary ring-opacity-60 scale-110" : ""
      }`}
      data-testid={`draggable-number-${number}`}
    >
      {number}
    </div>
  );
}
