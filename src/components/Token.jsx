import React from 'react';
import { getSquareCoordinates } from '../utils/boardUtils';
import { Cat, Dog, Skull, Zap, Ghost, Rocket, User, Bot } from 'lucide-react';

const AVATARS = { Cat, Dog, Skull, Zap, Ghost, Rocket, User, Bot };

const Token = ({ player, isCurrentTurn }) => {
  const { x, y } = getSquareCoordinates(player.pos);
  const Icon = AVATARS[player.avatar] || User;
  
  return (
    <div 
      className={`player-token ${isCurrentTurn ? 'active' : ''}`}
      style={{
        backgroundColor: 'var(--board-bg)',
        borderColor: '#333',
        left: `${x}%`,
        top: `${y}%`,
        zIndex: 10 + player.id
      }}
    >
      <Icon size={32} color={player.color} strokeWidth={3} />
    </div>
  );
};

export default Token;
