import React from 'react';

const PIECE_SYMBOLS = {
  white: {
    king: '♔',
    queen: '♕',
    rook: '♖',
    bishop: '♗',
    knight: '♘',
    pawn: '♙'
  },
  black: {
    king: '♚',
    queen: '♛',
    rook: '♜',
    bishop: '♝',
    knight: '♞',
    pawn: '♟'
  }
};

function ChessBoard({ gameState, selectedSquare, validMoves, lastMove, onSquareClick, playerColor }) {
  const renderSquare = (file, rank) => {
    const square = String.fromCharCode(97 + file) + (rank + 1);
    const isLight = (file + rank) % 2 === 0;
    const piece = gameState.board.find(p => p.position === square);
    
    let className = `square ${isLight ? 'light' : 'dark'}`;
    
    if (selectedSquare === square) {
      className += ' selected';
    }
    
    if (validMoves.includes(square)) {
      className += ' valid-move';
    }
    
    if (lastMove && (lastMove.from === square || lastMove.to === square)) {
      className += ' last-move';
    }

    return (
      <div
        key={square}
        className={className}
        onClick={() => onSquareClick(square)}
      >
        {piece && PIECE_SYMBOLS[piece.color][piece.type]}
      </div>
    );
  };

  const renderBoard = () => {
    const squares = [];
    
    // Render from white's perspective (rank 8 to 1) or flip for black
    const rankOrder = playerColor === 'black' ? [0,1,2,3,4,5,6,7] : [7,6,5,4,3,2,1,0];
    const fileOrder = playerColor === 'black' ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
    
    for (const rank of rankOrder) {
      for (const file of fileOrder) {
        squares.push(renderSquare(file, rank));
      }
    }
    
    return squares;
  };

  return (
    <div className="chess-board">
      {renderBoard()}
    </div>
  );
}

export default ChessBoard;