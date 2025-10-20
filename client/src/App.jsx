import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import GameLobby from './components/GameLobby';
import GameBoard from './components/GameBoard';
import './index.css';

function App() {
  const [socket, setSocket] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [playerId, setPlayerId] = useState(null);
  const [playerColor, setPlayerColor] = useState(null);
  const [gameStatus, setGameStatus] = useState('lobby'); // 'lobby', 'waiting', 'playing', 'ended'
  const [error, setError] = useState(null);

  useEffect(() => {
    const backendUrl = process.env.NODE_ENV === 'production' 
      ? window.location.origin 
      : 'http://localhost:8080';
    
    console.log('Connecting to:', backendUrl);
    const newSocket = io(backendUrl, {
      transports: ['websocket', 'polling'],
      timeout: 10000,
      forceNew: true
    });
    setSocket(newSocket);

    newSocket.on('waiting_for_opponent', (data) => {
      setPlayerId(data.playerId);
      setGameStatus('waiting');
      setError(null);
    });

    newSocket.on('game_started', (data) => {
      setGameState(data.gameState);
      setPlayerId(data.playerId);
      setPlayerColor(data.color);
      setGameStatus('playing');
      setError(null);
    });

    newSocket.on('move_made', (data) => {
      setGameState(data.gameState);
    });

    newSocket.on('game_ended', (data) => {
      setGameState(data.finalState);
      setGameStatus('ended');
    });

    newSocket.on('move_error', (data) => {
      setError(data.message);
      setTimeout(() => setError(null), 3000);
    });

    newSocket.on('player_disconnected', (data) => {
      setError('Opponent disconnected');
    });

    newSocket.on('error', (data) => {
      setError(data.message);
      setTimeout(() => setError(null), 3000);
    });

    newSocket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      setError('Connection failed. Please try again.');
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const joinGame = () => {
    if (socket) {
      socket.emit('join_game');
    }
  };

  const makeMove = (from, to) => {
    if (socket && gameState) {
      socket.emit('make_move', {
        gameId: gameState.gameId,
        move: { from, to }
      });
    }
  };

  const resetGame = () => {
    setGameState(null);
    setPlayerId(null);
    setPlayerColor(null);
    setGameStatus('lobby');
    setError(null);
  };

  return (
    <div className="app">
      <h1 style={{ color: 'white', textShadow: '2px 2px 4px rgba(0,0,0,0.3)', marginBottom: '30px' }}>
        ♟️ Chess Game
      </h1>
      
      <div className="game-container">
        {error && <div className="error">{error}</div>}
        
        {gameStatus === 'lobby' && (
          <GameLobby onJoinGame={joinGame} />
        )}
        
        {gameStatus === 'waiting' && (
          <div className="waiting">
            <h2>Waiting for opponent...</h2>
            <div className="spinner"></div>
            <p>Player ID: {playerId}</p>
          </div>
        )}
        
        {(gameStatus === 'playing' || gameStatus === 'ended') && gameState && (
          <GameBoard 
            gameState={gameState}
            playerId={playerId}
            playerColor={playerColor}
            onMakeMove={makeMove}
            gameEnded={gameStatus === 'ended'}
            onResetGame={resetGame}
          />
        )}
      </div>
    </div>
  );
}

export default App;