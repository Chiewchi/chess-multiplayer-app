const { PieceType, Color, Position, Piece } = require('./types');

class Board {
  constructor() {
    this.squares = this.initializeBoard();
  }

  initializeBoard() {
    const board = Array(8).fill(null).map(() => Array(8).fill(null));
    
    // Place pawns
    for (let col = 0; col < 8; col++) {
      board[1][col] = new Piece(PieceType.PAWN, Color.BLACK, new Position(1, col));
      board[6][col] = new Piece(PieceType.PAWN, Color.WHITE, new Position(6, col));
    }
    
    // Place other pieces
    const backRow = [PieceType.ROOK, PieceType.KNIGHT, PieceType.BISHOP, PieceType.QUEEN, 
                     PieceType.KING, PieceType.BISHOP, PieceType.KNIGHT, PieceType.ROOK];
    
    for (let col = 0; col < 8; col++) {
      board[0][col] = new Piece(backRow[col], Color.BLACK, new Position(0, col));
      board[7][col] = new Piece(backRow[col], Color.WHITE, new Position(7, col));
    }
    
    return board;
  }

  getPiece(position) {
    if (!position.isValid()) return null;
    return this.squares[position.row][position.col];
  }

  setPiece(position, piece) {
    if (!position.isValid()) return;
    this.squares[position.row][position.col] = piece;
    if (piece) {
      piece.position = position;
    }
  }

  removePiece(position) {
    if (!position.isValid()) return null;
    const piece = this.squares[position.row][position.col];
    this.squares[position.row][position.col] = null;
    return piece;
  }

  movePiece(from, to) {
    const piece = this.removePiece(from);
    if (piece) {
      piece.hasMoved = true;
      this.setPiece(to, piece);
    }
    return piece;
  }

  getKingPosition(color) {
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = this.squares[row][col];
        if (piece && piece.type === PieceType.KING && piece.color === color) {
          return new Position(row, col);
        }
      }
    }
    return null;
  }

  isSquareAttacked(position, byColor) {
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = this.squares[row][col];
        if (piece && piece.color === byColor) {
          if (this.canPieceAttackSquare(piece, position)) {
            return true;
          }
        }
      }
    }
    return false;
  }

  canPieceAttackSquare(piece, targetPosition) {
    const from = piece.position;
    const rowDiff = targetPosition.row - from.row;
    const colDiff = targetPosition.col - from.col;
    
    switch (piece.type) {
      case PieceType.PAWN:
        const direction = piece.color === Color.WHITE ? -1 : 1;
        return rowDiff === direction && Math.abs(colDiff) === 1;
      
      case PieceType.ROOK:
        return (rowDiff === 0 || colDiff === 0) && this.isPathClear(from, targetPosition);
      
      case PieceType.BISHOP:
        return Math.abs(rowDiff) === Math.abs(colDiff) && this.isPathClear(from, targetPosition);
      
      case PieceType.QUEEN:
        return (rowDiff === 0 || colDiff === 0 || Math.abs(rowDiff) === Math.abs(colDiff)) && 
               this.isPathClear(from, targetPosition);
      
      case PieceType.KNIGHT:
        return (Math.abs(rowDiff) === 2 && Math.abs(colDiff) === 1) || 
               (Math.abs(rowDiff) === 1 && Math.abs(colDiff) === 2);
      
      case PieceType.KING:
        return Math.abs(rowDiff) <= 1 && Math.abs(colDiff) <= 1;
      
      default:
        return false;
    }
  }

  isPathClear(from, to) {
    const rowStep = Math.sign(to.row - from.row);
    const colStep = Math.sign(to.col - from.col);
    
    let currentRow = from.row + rowStep;
    let currentCol = from.col + colStep;
    
    while (currentRow !== to.row || currentCol !== to.col) {
      if (this.squares[currentRow][currentCol] !== null) {
        return false;
      }
      currentRow += rowStep;
      currentCol += colStep;
    }
    
    return true;
  }

  clone() {
    const newBoard = new Board();
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = this.squares[row][col];
        if (piece) {
          newBoard.squares[row][col] = new Piece(piece.type, piece.color, new Position(row, col));
          newBoard.squares[row][col].hasMoved = piece.hasMoved;
        }
      }
    }
    return newBoard;
  }

  toArray() {
    const result = [];
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = this.squares[row][col];
        if (piece) {
          result.push({
            type: piece.type,
            color: piece.color,
            position: new Position(row, col).toString()
          });
        }
      }
    }
    return result;
  }
}

module.exports = Board;