// Domain Types and Enums

const Color = {
  WHITE: 'white',
  BLACK: 'black'
};

const PieceType = {
  KING: 'king',
  QUEEN: 'queen',
  ROOK: 'rook',
  BISHOP: 'bishop',
  KNIGHT: 'knight',
  PAWN: 'pawn'
};

const GameStatus = {
  WAITING_FOR_PLAYERS: 'waiting',
  IN_PROGRESS: 'active',
  COMPLETED: 'completed',
  ABANDONED: 'abandoned'
};

const GameResult = {
  WHITE_WINS: 'white_wins',
  BLACK_WINS: 'black_wins',
  DRAW: 'draw',
  STALEMATE: 'stalemate'
};

class Position {
  constructor(row, col) {
    this.row = row;
    this.col = col;
  }

  toString() {
    return String.fromCharCode(97 + this.col) + (8 - this.row);
  }

  static fromString(str) {
    const col = str.charCodeAt(0) - 97;
    const row = 8 - parseInt(str[1]);
    return new Position(row, col);
  }

  equals(other) {
    return this.row === other.row && this.col === other.col;
  }

  isValid() {
    return this.row >= 0 && this.row < 8 && this.col >= 0 && this.col < 8;
  }
}

class Piece {
  constructor(type, color, position) {
    this.type = type;
    this.color = color;
    this.position = position;
    this.hasMoved = false;
  }
}

class Move {
  constructor(from, to, piece, capturedPiece = null) {
    this.from = from;
    this.to = to;
    this.piece = piece;
    this.capturedPiece = capturedPiece;
    this.timestamp = new Date();
    this.isCheck = false;
    this.isCheckmate = false;
    this.notation = this.generateNotation();
  }

  generateNotation() {
    return `${this.from.toString()}-${this.to.toString()}`;
  }
}

class Player {
  constructor(id, color) {
    this.id = id;
    this.color = color;
    this.isConnected = true;
    this.timeRemaining = 600000; // 10 minutes in ms
  }
}

module.exports = {
  Color,
  PieceType,
  GameStatus,
  GameResult,
  Position,
  Piece,
  Move,
  Player
};