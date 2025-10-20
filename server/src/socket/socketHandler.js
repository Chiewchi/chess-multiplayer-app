const GameManager = require('../domain/GameManager');

class SocketHandler {
  constructor(io) {
    this.io = io;
    this.gameManager = new GameManager();
    this.playerSockets = new Map(); // playerId -> socket
    this.socketPlayers = new Map(); // socketId -> playerId
  }

  handleConnection(socket) {
    console.log('Player connected:', socket.id);

    socket.on('join_game', () => {
      this.handleJoinGame(socket);
    });

    socket.on('make_move', (data) => {
      this.handleMakeMove(socket, data);
    });

    socket.on('spectate_game', (data) => {
      this.handleSpectateGame(socket, data);
    });

    socket.on('disconnect', () => {
      this.handleDisconnect(socket);
    });
  }

  handleJoinGame(socket) {
    const result = this.gameManager.createOrJoinGame(socket.id);
    
    if (result.waiting) {
      socket.emit('waiting_for_opponent', { playerId: result.playerId });
      this.playerSockets.set(result.playerId, socket);
      this.socketPlayers.set(socket.id, result.playerId);
    } else {
      // Game created with two players
      const { gameId, whitePlayerId, blackPlayerId, game } = result;
      
      // Store player-socket mappings
      const whiteSocket = whitePlayerId === socket.id ? socket : this.playerSockets.get(whitePlayerId);
      const blackSocket = blackPlayerId === socket.id ? socket : this.playerSockets.get(blackPlayerId);
      
      this.playerSockets.set(whitePlayerId, whiteSocket);
      this.playerSockets.set(blackPlayerId, blackSocket);
      this.socketPlayers.set(whiteSocket.id, whitePlayerId);
      this.socketPlayers.set(blackSocket.id, blackPlayerId);

      // Join both players to game room
      whiteSocket.join(gameId);
      blackSocket.join(gameId);

      // Notify both players
      whiteSocket.emit('game_started', {
        gameId,
        playerId: whitePlayerId,
        color: 'white',
        gameState: game.toDTO()
      });

      blackSocket.emit('game_started', {
        gameId,
        playerId: blackPlayerId,
        color: 'black',
        gameState: game.toDTO()
      });

      console.log(`Game ${gameId} started with players ${whitePlayerId} (white) and ${blackPlayerId} (black)`);
    }
  }

  handleMakeMove(socket, data) {
    const playerId = this.socketPlayers.get(socket.id);
    if (!playerId) {
      socket.emit('error', { message: 'Player not found' });
      return;
    }

    const result = this.gameManager.makeMove(data.gameId, playerId, data.move);
    
    if (result.success) {
      // Broadcast move to all players in the game
      this.io.to(data.gameId).emit('move_made', {
        move: {
          from: result.move.from.toString(),
          to: result.move.to.toString(),
          piece: result.move.piece,
          notation: result.move.notation,
          timestamp: result.move.timestamp,
          isCheck: result.move.isCheck,
          isCheckmate: result.move.isCheckmate
        },
        gameState: result.game.toDTO(),
        nextTurn: result.game.currentTurn
      });

      if (result.gameEnded) {
        this.io.to(data.gameId).emit('game_ended', {
          result: result.game.result,
          winner: result.game.winner,
          finalState: result.game.toDTO()
        });
      }
    } else {
      socket.emit('move_error', { 
        message: result.error,
        gameId: data.gameId 
      });
    }
  }

  handleSpectateGame(socket, data) {
    const game = this.gameManager.getGame(data.gameId);
    if (!game) {
      socket.emit('error', { message: 'Game not found' });
      return;
    }

    socket.join(data.gameId);
    socket.emit('spectating_game', {
      gameId: data.gameId,
      gameState: game.toDTO()
    });
  }

  handleDisconnect(socket) {
    const playerId = this.socketPlayers.get(socket.id);
    if (playerId) {
      console.log('Player disconnected:', playerId);
      
      // Find the game this player is in
      const games = this.gameManager.games;
      for (const [gameId, game] of games) {
        if (game.whitePlayer.id === playerId || game.blackPlayer.id === playerId) {
          this.gameManager.handlePlayerDisconnect(gameId, playerId);
          
          // Notify other player
          this.io.to(gameId).emit('player_disconnected', {
            playerId,
            gameId
          });
          break;
        }
      }

      // Clean up mappings
      this.playerSockets.delete(playerId);
      this.socketPlayers.delete(socket.id);
    }
  }

  getActiveGames() {
    return this.gameManager.getActiveGames();
  }
}

module.exports = SocketHandler;