import React, { useState, useEffect } from 'react';

function GameInfo({ gameState, playerColor, isMyTurn }) {
  const [whiteTime, setWhiteTime] = useState(gameState.timeRemaining.white);
  const [blackTime, setBlackTime] = useState(gameState.timeRemaining.black);

  useEffect(() => {
    setWhiteTime(gameState.timeRemaining.white);
    setBlackTime(gameState.timeRemaining.black);
  }, [gameState.timeRemaining]);

  const formatTime = (milliseconds) => {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const whitePlayer = gameState.players.white;
  const blackPlayer = gameState.players.black;

  return (
    <div className="game-info">
      <div className="player-info">
        <div className="player-name">
          {playerColor === 'white' ? 'You' : 'Opponent'} (White)
          {!whitePlayer.isConnected && ' (Disconnected)'}
        </div>
        <div className="player-time">{formatTime(whiteTime)}</div>
      </div>
      
      <div className="turn-indicator">
        {gameState.currentTurn === 'white' ? "White's Turn" : "Black's Turn"}
        {isMyTurn && <div style={{ fontSize: '16px', marginTop: '5px' }}>Your move!</div>}
        {gameState.inCheck && (
          <div style={{ fontSize: '16px', color: '#ff4444', marginTop: '5px' }}>
            Check!
          </div>
        )}
      </div>
      
      <div className="player-info">
        <div className="player-name">
          {playerColor === 'black' ? 'You' : 'Opponent'} (Black)
          {!blackPlayer.isConnected && ' (Disconnected)'}
        </div>
        <div className="player-time">{formatTime(blackTime)}</div>
      </div>
    </div>
  );
}

export default GameInfo;