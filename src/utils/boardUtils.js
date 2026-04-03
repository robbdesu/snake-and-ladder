export const generateBoard = () => {
  const board = [];
  // Row 9 is the top row, Row 0 is the bottom row
  for (let row = 9; row >= 0; row--) {
    const rowSquares = [];
    const isEvenRow = row % 2 === 0; // 0, 2, 4, 6, 8 (bottom-left to right)
    for (let col = 0; col < 10; col++) {
      const squareNum = row * 10 + (isEvenRow ? col + 1 : 10 - col);
      rowSquares.push(squareNum);
    }
    board.push(rowSquares);
  }
  return board;
};

// Returns x, y as percentages (0-100) representing the center of the cell
export const getSquareCoordinates = (square) => {
  if (square < 1) return { x: 5, y: 95 }; // Default start
  if (square > 100) return { x: 5, y: 5 }; // End
  
  const zeroIndexed = square - 1;
  const row = Math.floor(zeroIndexed / 10);
  const isEvenRow = row % 2 === 0;
  const col = isEvenRow ? (zeroIndexed % 10) : (9 - (zeroIndexed % 10));
  
  // 10x10 grid relative percentage points. Center of a cell
  // bottom row (row=0) should be at y=95%, col=0 should be x=5%
  return {
    x: col * 10 + 5,
    y: (9 - row) * 10 + 5
  };
};
