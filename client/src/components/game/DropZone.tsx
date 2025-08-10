import { useDrop } from "react-dnd";
import { useGame } from "@/hooks/use-game";

interface DropZoneProps {
  index: number;
  value: number | null;
}

export function DropZone({ index, value }: DropZoneProps) {
  const { state, dispatch } = useGame();



  const [{ isOver }, drop] = useDrop(() => ({
    accept: "number",
    drop: (item: { number: number }) => {
      console.log("Dropping number", item.number, "at index", index);
      dispatch({ type: "UPDATE_GRID", index, value: item.number });
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }), [dispatch, index]);

  const handleClick = () => {
    if (value !== null) {
      // Click filled cell to undo placement
      dispatch({ type: "UNDO_PLACEMENT", index });
    } else {
      // Click empty cell to place selected number
      dispatch({ type: "PLACE_SELECTED_NUMBER", index });
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent browser context menu
    if (value !== null) {
      dispatch({ type: "UNDO_PLACEMENT", index });
    }
  };

  return (
    <div
      ref={drop}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      className={`w-16 h-16 border-2 border-dashed rounded-xl flex items-center justify-center text-lg font-bold transition-all cursor-pointer ${
        isOver 
          ? "border-primary bg-primary/10" 
          : value !== null
            ? "border-success bg-success/10 text-success hover:border-red-400 hover:bg-red-50"
            : "border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 hover:border-primary hover:bg-primary/5"
      }`}
      data-testid={`drop-zone-${index}`}
      title={value !== null ? `Click to remove ${value}` : "Click to place selected number"}
    >
      {value !== null ? (
        <span className="font-bold">{value}</span>
      ) : (
        <span className="text-gray-400">?</span>
      )}
    </div>
  );
}
