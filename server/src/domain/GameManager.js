const { v4: uuidv4 } = require('uuid');
const Game = require('./Game');
const { Player, Color } = require('./types');
const ChessEngine = require('./ChessEngine');

class GameManager {
  constructor() {
    this.games = new Map();
    this.waitingPlayers = [];
    this.chessEngine = new ChessEngine();
  }

  createOrJoinGame(socketId) {
    // Check if there's a waiting player
    if (this.waitingPlayers.length > 0) {
      const whitePlayerId = this.waitingPlayers.shift();
      const blackPlayerId = socketId;
      
      const gameId = uuidv4();
      const whitePlayer = new Player(whitePlayerId, Color.WHITE);
      const blackPlayer = new Player(blackPlayerId, Color.BLACK);
      
      const game = new Game(gameId, whitePlayer, blackPlayer);
      this.games.set(gameId, game);
      
      return {
        gameId,
        whitePlayerId,
        blackPlayerId,
        game
      };
    } else {
      // Add player to waiting list
      this.waitingPlayers.push(socketId);
      return { waiting: true, playerId: socketId };
    }
  }

  getGame(gameId) {
    return this.games.get(gameId);
  }

  makeMove(gameId, playerId, moveData) {
    const game = this.getGame(gameId);
    if (!game) {
      return { success: false, error: 'Game not found' };
    }

    if (!game.isPlayerTurn(playerId)) {
      return { success: false, error: 'Not your turn' };
    }

    const result = this.chessEngine.executeMove(game, moveData.from, moveData.to);
    return result;
  }

  handlePlayerDisconnect(gameId, playerId) {
    const game = this.getGame(gameId);
    if (game) {
      if (game.whitePlayer.id === playerId) {
        game.whitePlayer.isConnected = false;
      } else if (game.blackPlayer.id === playerId) {
        game.blackPlayer.isConnected = false;
      }
    }

    // Remove from waiting list if disconnected while waiting
    this.waitingPlayers = this.waitingPlayers.filter(id => id !== playerId);
  }

  handlePlayerReconnect(gameId, playerId) {
    const game = this.getGame(gameId);
    if (game) {
      if (game.whitePlayer.id === playerId) {
        game.whitePlayer.isConnected = true;
      } else if (game.blackPlayer.id === playerId) {
        game.blackPlayer.isConnected = true;
      }
    }
  }

  getActiveGames() {
    return Array.from(this.games.values())
      .filter(game => game.status === 'active')
      .map(game => ({
        gameId: game.id,
        players: {
          white: game.whitePlayer.id,
          black: game.blackPlayer.id
        },
        moveCount: game.moveHistory.length
      }));
  }

  removeGame(gameId) {
    this.games.delete(gameId);
  }
}

module.exports = GameManager;