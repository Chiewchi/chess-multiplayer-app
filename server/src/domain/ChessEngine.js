const { Position, Move, PieceType, Color, GameResult } = require('./types');

class ChessEngine {
  validateMove(game, from, to) {
    const fromPos = Position.fromString(from);
    const toPos = Position.fromString(to);
    
    if (!fromPos.isValid() || !toPos.isValid()) {
      return { isValid: false, reason: 'Invalid position' };
    }

    const piece = game.board.getPiece(fromPos);
    if (!piece) {
      return { isValid: false, reason: 'No piece at source position' };
    }

    if (piece.color !== game.currentTurn) {
      return { isValid: false, reason: 'Not your piece' };
    }

    const targetPiece = game.board.getPiece(toPos);
    if (targetPiece && targetPiece.color === piece.color) {
      return { isValid: false, reason: 'Cannot capture own piece' };
    }

    if (!this.isValidPieceMove(piece, fromPos, toPos, game.board)) {
      return { isValid: false, reason: 'Invalid move for this piece' };
    }

    // Check if move would leave king in check
    const testBoard = game.board.clone();
    testBoard.movePiece(fromPos, toPos);
    if (this.isInCheck(testBoard, game.currentTurn)) {
      return { isValid: false, reason: 'Move would leave king in check' };
    }

    return { isValid: true };
  }

  executeMove(game, from, to) {
    const validation = this.validateMove(game, from, to);
    if (!validation.isValid) {
      return { success: false, error: validation.reason };
    }

    const fromPos = Position.fromString(from);
    const toPos = Position.fromString(to);
    const piece = game.board.getPiece(fromPos);
    const capturedPiece = game.board.getPiece(toPos);

    // Execute the move
    game.board.movePiece(fromPos, toPos);
    
    // Create move record
    const move = new Move(fromPos, toPos, piece.type, capturedPiece?.type);
    
    // Check for check/checkmate
    const opponentColor = game.currentTurn === Color.WHITE ? Color.BLACK : Color.WHITE;
    move.isCheck = this.isInCheck(game.board, opponentColor);
    move.isCheckmate = this.isCheckmate(game.board, opponentColor);

    game.addMove(move);
    
    // Check for game end
    if (move.isCheckmate) {
      game.endGame(
        game.currentTurn === Color.WHITE ? GameResult.WHITE_WINS : GameResult.BLACK_WINS,
        game.currentTurn
      );
    } else if (this.isStalemate(game.board, opponentColor)) {
      game.endGame(GameResult.STALEMATE);
    }

    game.switchTurn();

    return { 
      success: true, 
      move: move,
      game: game,
      gameEnded: game.status === 'completed'
    };
  }

  isValidPieceMove(piece, from, to, board) {
    const rowDiff = to.row - from.row;
    const colDiff = to.col - from.col;

    switch (piece.type) {
      case PieceType.PAWN:
        return this.isValidPawnMove(piece, from, to, board, rowDiff, colDiff);
      case PieceType.ROOK:
        return (rowDiff === 0 || colDiff === 0) && board.isPathClear(from, to);
      case PieceType.BISHOP:
        return Math.abs(rowDiff) === Math.abs(colDiff) && board.isPathClear(from, to);
      case PieceType.QUEEN:
        return (rowDiff === 0 || colDiff === 0 || Math.abs(rowDiff) === Math.abs(colDiff)) && 
               board.isPathClear(from, to);
      case PieceType.KNIGHT:
        return (Math.abs(rowDiff) === 2 && Math.abs(colDiff) === 1) || 
               (Math.abs(rowDiff) === 1 && Math.abs(colDiff) === 2);
      case PieceType.KING:
        return Math.abs(rowDiff) <= 1 && Math.abs(colDiff) <= 1;
      default:
        return false;
    }
  }

  isValidPawnMove(piece, from, to, board, rowDiff, colDiff) {
    const direction = piece.color === Color.WHITE ? -1 : 1;
    const startRow = piece.color === Color.WHITE ? 6 : 1;
    const targetPiece = board.getPiece(to);

    // Forward move
    if (colDiff === 0) {
      if (targetPiece) return false; // Can't capture forward
      if (rowDiff === direction) return true; // One square forward
      if (from.row === startRow && rowDiff === 2 * direction) return true; // Two squares from start
    }
    
    // Diagonal capture
    if (Math.abs(colDiff) === 1 && rowDiff === direction) {
      return targetPiece && targetPiece.color !== piece.color;
    }

    return false;
  }

  isInCheck(board, color) {
    const kingPosition = board.getKingPosition(color);
    if (!kingPosition) return false;
    
    const opponentColor = color === Color.WHITE ? Color.BLACK : Color.WHITE;
    return board.isSquareAttacked(kingPosition, opponentColor);
  }

  isCheckmate(board, color) {
    if (!this.isInCheck(board, color)) return false;
    return this.hasNoValidMoves(board, color);
  }

  isStalemate(board, color) {
    if (this.isInCheck(board, color)) return false;
    return this.hasNoValidMoves(board, color);
  }

  hasNoValidMoves(board, color) {
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board.getPiece(new Position(row, col));
        if (piece && piece.color === color) {
          for (let toRow = 0; toRow < 8; toRow++) {
            for (let toCol = 0; toCol < 8; toCol++) {
              const from = new Position(row, col);
              const to = new Position(toRow, toCol);
              
              if (this.isValidPieceMove(piece, from, to, board)) {
                const testBoard = board.clone();
                testBoard.movePiece(from, to);
                if (!this.isInCheck(testBoard, color)) {
                  return false; // Found a valid move
                }
              }
            }
          }
        }
      }
    }
    return true; // No valid moves found
  }
}

module.exports = ChessEngine;