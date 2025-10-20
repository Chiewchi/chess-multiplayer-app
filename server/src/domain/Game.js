const { GameStatus, Color, GameResult } = require('./types');
const Board = require('./Board');

class Game {
  constructor(id, whitePlayer, blackPlayer) {
    this.id = id;
    this.whitePlayer = whitePlayer;
    this.blackPlayer = blackPlayer;
    this.board = new Board();
    this.currentTurn = Color.WHITE;
    this.status = GameStatus.IN_PROGRESS;
    this.moveHistory = [];
    this.startTime = new Date();
    this.result = null;
  }

  getCurrentPlayer() {
    return this.currentTurn === Color.WHITE ? this.whitePlayer : this.blackPlayer;
  }

  getOpponentPlayer() {
    return this.currentTurn === Color.WHITE ? this.blackPlayer : this.whitePlayer;
  }

  switchTurn() {
    this.currentTurn = this.currentTurn === Color.WHITE ? Color.BLACK : Color.WHITE;
  }

  addMove(move) {
    this.moveHistory.push(move);
  }

  endGame(result, winner = null) {
    this.status = GameStatus.COMPLETED;
    this.result = result;
    this.winner = winner;
  }

  isPlayerTurn(playerId) {
    const currentPlayer = this.getCurrentPlayer();
    return currentPlayer && currentPlayer.id === playerId;
  }

  toDTO() {
    return {
      gameId: this.id,
      board: this.board.toArray(),
      currentTurn: this.currentTurn,
      status: this.status,
      moveHistory: this.moveHistory.map(move => ({
        from: move.from.toString(),
        to: move.to.toString(),
        piece: move.piece,
        notation: move.notation,
        timestamp: move.timestamp,
        isCheck: move.isCheck,
        isCheckmate: move.isCheckmate
      })),
      timeRemaining: {
        white: this.whitePlayer.timeRemaining,
        black: this.blackPlayer.timeRemaining
      },
      players: {
        white: {
          id: this.whitePlayer.id,
          isConnected: this.whitePlayer.isConnected
        },
        black: {
          id: this.blackPlayer.id,
          isConnected: this.blackPlayer.isConnected
        }
      },
      result: this.result,
      winner: this.winner
    };
  }
}

module.exports = Game;