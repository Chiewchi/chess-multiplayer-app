const express = require('express');
const router = express.Router();

// This will be injected by the main app
let socketHandler = null;

function setSocketHandler(handler) {
  socketHandler = handler;
}

// Get game state
router.get('/games/:gameId', (req, res) => {
  if (!socketHandler) {
    return res.status(500).json({ error: 'Socket handler not initialized' });
  }

  const game = socketHandler.gameManager.getGame(req.params.gameId);
  if (!game) {
    return res.status(404).json({ error: 'Game not found' });
  }

  res.json(game.toDTO());
});

// Get active games (for spectators)
router.get('/games', (req, res) => {
  if (!socketHandler) {
    return res.status(500).json({ error: 'Socket handler not initialized' });
  }

  const activeGames = socketHandler.getActiveGames();
  res.json({ games: activeGames });
});

module.exports = { router, setSocketHandler };