import React from 'react';

function GameLobby({ onJoinGame }) {
  return (
    <div className="lobby">
      <h2>Welcome to Chess!</h2>
      <p>Click the button below to find an opponent and start playing.</p>
      <button className="join-button" onClick={onJoinGame}>
        🎮 Find Game
      </button>
      <div style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
        <p>• You'll be matched with another player automatically</p>
        <p>• Games follow standard chess rules</p>
        <p>• Each player has 10 minutes total</p>
      </div>
    </div>
  );
}

export default GameLobby;