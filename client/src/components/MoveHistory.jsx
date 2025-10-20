import React from 'react';

function MoveHistory({ moves }) {
  if (!moves || moves.length === 0) {
    return (
      <div className="move-history">
        <h3>Move History</h3>
        <p style={{ color: '#666', fontStyle: 'italic' }}>No moves yet</p>
      </div>
    );
  }

  const formatMove = (move, index) => {
    const moveNumber = Math.floor(index / 2) + 1;
    const isWhiteMove = index % 2 === 0;
    
    return {
      number: isWhiteMove ? moveNumber : null,
      notation: move.notation,
      isWhite: isWhiteMove
    };
  };

  return (
    <div className="move-history">
      <h3>Move History ({moves.length} moves)</h3>
      <div className="move-list">
        {moves.map((move, index) => {
          const formattedMove = formatMove(move, index);
          return (
            <div key={index} className="move-item">
              {formattedMove.number && (
                <span style={{ fontWeight: 'bold', marginRight: '5px' }}>
                  {formattedMove.number}.
                </span>
              )}
              <span style={{ color: formattedMove.isWhite ? '#333' : '#666' }}>
                {formattedMove.notation}
              </span>
              {move.isCheck && <span style={{ color: 'red' }}> +</span>}
              {move.isCheckmate && <span style={{ color: 'red' }}> #</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MoveHistory;