import React, { useState, useEffect } from 'react';
import ChessBoard from './ChessBoard';
import GameInfo from './GameInfo';
import MoveHistory from './MoveHistory';

function GameBoard({ gameState, playerId, playerColor, onMakeMove, gameEnded, onResetGame }) {
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [validMoves, setValidMoves] = useState([]);

  const isMyTurn = gameState.currentTurn === playerColor;
  const lastMove = gameState.moveHistory.length > 0 ? 
    gameState.moveHistory[gameState.moveHistory.length - 1] : null;

  const handleSquareClick = (square) => {
    if (gameEnded || !isMyTurn) return;

    const piece = gameState.board.find(p => p.position === square);
    
    if (selectedSquare === square) {
      // Deselect if clicking the same square
      setSelectedSquare(null);
      setValidMoves([]);
    } else if (selectedSquare && validMoves.includes(square)) {
      // Make move if clicking a valid destination
      onMakeMove(selectedSquare, square);
      setSelectedSquare(null);
      setValidMoves([]);
    } else if (piece && piece.color === playerColor) {
      // Select piece if it's the player's piece
      setSelectedSquare(square);
      setValidMoves(getValidMovesForPiece(square, piece));
    } else {
      // Clear selection if clicking elsewhere
      setSelectedSquare(null);
      setValidMoves([]);
    }
  };

  const getValidMovesForPiece = (square, piece) => {
    // Basic valid moves calculation (simplified)
    // In a full implementation, this would use the chess engine
    const moves = [];
    const [file, rank] = [square.charCodeAt(0) - 97, parseInt(square[1]) - 1];
    
    // Add some basic moves for demonstration
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const newSquare = String.fromCharCode(97 + i) + (j + 1);
        if (newSquare !== square && isValidMoveForPiece(piece, square, newSquare)) {
          moves.push(newSquare);
        }
      }
    }
    
    return moves;
  };

  const isValidMoveForPiece = (piece, from, to) => {
    // Simplified move validation for UI purposes
    // The server will do the real validation
    const fromFile = from.charCodeAt(0) - 97;
    const fromRank = parseInt(from[1]) - 1;
    const toFile = to.charCodeAt(0) - 97;
    const toRank = parseInt(to[1]) - 1;
    
    const fileDiff = Math.abs(toFile - fromFile);
    const rankDiff = Math.abs(toRank - fromRank);
    
    switch (piece.type) {
      case 'pawn':
        const direction = piece.color === 'white' ? 1 : -1;
        const startRank = piece.color === 'white' ? 1 : 6;
        if (fileDiff === 0) {
          return (toRank - fromRank === direction) || 
                 (fromRank === startRank && toRank - fromRank === 2 * direction);
        }
        return fileDiff === 1 && toRank - fromRank === direction;
      
      case 'rook':
        return fileDiff === 0 || rankDiff === 0;
      
      case 'bishop':
        return fileDiff === rankDiff;
      
      case 'queen':
        return fileDiff === 0 || rankDiff === 0 || fileDiff === rankDiff;
      
      case 'knight':
        return (fileDiff === 2 && rankDiff === 1) || (fileDiff === 1 && rankDiff === 2);
      
      case 'king':
        return fileDiff <= 1 && rankDiff <= 1;
      
      default:
        return false;
    }
  };

  return (
    <div>
      <GameInfo 
        gameState={gameState}
        playerColor={playerColor}
        isMyTurn={isMyTurn}
      />
      
      <ChessBoard
        gameState={gameState}
        selectedSquare={selectedSquare}
        validMoves={validMoves}
        lastMove={lastMove}
        onSquareClick={handleSquareClick}
        playerColor={playerColor}
      />
      
      {gameEnded && (
        <div className="game-ended">
          <h2>Game Over!</h2>
          <p>
            {gameState.result === 'white_wins' && 'White wins!'}
            {gameState.result === 'black_wins' && 'Black wins!'}
            {gameState.result === 'draw' && 'Draw!'}
            {gameState.result === 'stalemate' && 'Stalemate!'}
          </p>
          <button className="join-button" onClick={onResetGame} style={{ marginTop: '10px' }}>
            🎮 New Game
          </button>
        </div>
      )}
      
      <MoveHistory moves={gameState.moveHistory} />
    </div>
  );
}

export default GameBoard;