import React from "react";

interface BingoLineOverlayProps {
  completedLines: number[];
  gridSize: number; // Size of each grid cell in pixels
}

export function BingoLineOverlay({ completedLines, gridSize }: BingoLineOverlayProps) {
  const strokeWidth = 6;
  const color = "#22c55e"; // Green color for completed lines
  
  const renderLine = (lineIndex: number) => {
    const centerOffset = gridSize / 2; // Center of each cell
    const gap = 8; // Gap between cells
    const totalCellSize = gridSize + gap;
    
    let x1, y1, x2, y2;
    
    if (lineIndex < 5) {
      // Horizontal lines (rows 0-4)
      const row = lineIndex;
      y1 = y2 = row * totalCellSize + centerOffset;
      x1 = centerOffset;
      x2 = 4 * totalCellSize + centerOffset;
    } else if (lineIndex < 10) {
      // Vertical lines (columns 5-9)
      const col = lineIndex - 5;
      x1 = x2 = col * totalCellSize + centerOffset;
      y1 = centerOffset;
      y2 = 4 * totalCellSize + centerOffset;
    } else if (lineIndex === 10) {
      // Main diagonal (top-left to bottom-right)
      x1 = centerOffset;
      y1 = centerOffset;
      x2 = 4 * totalCellSize + centerOffset;
      y2 = 4 * totalCellSize + centerOffset;
    } else if (lineIndex === 11) {
      // Anti-diagonal (top-right to bottom-left)
      x1 = 4 * totalCellSize + centerOffset;
      y1 = centerOffset;
      x2 = centerOffset;
      y2 = 4 * totalCellSize + centerOffset;
    } else {
      return null;
    }
    
    return (
      <line
        key={lineIndex}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        className="animate-pulse"
        style={{
          filter: "drop-shadow(0 2px 8px rgba(34, 197, 94, 0.4))",
          opacity: 0.9
        }}
        strokeDasharray="0"
      />
    );
  };
  
  const svgSize = 5 * gridSize + 4 * 8; // 5 cells + 4 gaps
  
  return (
    <svg
      className="absolute inset-0 pointer-events-none z-10"
      width={svgSize}
      height={svgSize}
      style={{
        width: `${svgSize}px`,
        height: `${svgSize}px`,
      }}
    >
      {completedLines.map(renderLine)}
    </svg>
  );
}