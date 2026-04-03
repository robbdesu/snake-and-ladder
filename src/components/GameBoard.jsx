import React from 'react';
import { generateBoard, getSquareCoordinates } from '../utils/boardUtils';
import { SNAKES, LADDERS } from '../utils/gameConstants';

const GameBoard = ({ properties = {}, players = [], children }) => {
  const board = generateBoard();

  const renderSVGConnections = () => {
    const lines = [];
    
    // Pattern Definitions for Cartoon Theme
    lines.push(
      <defs key="defs">
        {/* Polka Dots for snake */}
        <pattern id="snakePolka" patternUnits="userSpaceOnUse" width="10" height="10">
          <circle cx="5" cy="5" r="2.5" fill="#ffffff" opacity="0.4"/>
        </pattern>
        <pattern id="snakePolkaPurple" patternUnits="userSpaceOnUse" width="10" height="10">
          <circle cx="5" cy="5" r="2.5" fill="#FFE6F2" opacity="0.6"/>
        </pattern>
      </defs>
    );
    
    // Colorful Plastic Ladders
    Object.entries(LADDERS).forEach(([start, end], index) => {
      const startCoord = getSquareCoordinates(Number(start));
      const endCoord = getSquareCoordinates(Number(end));
      
      const dx = endCoord.x - startCoord.x;
      const dy = endCoord.y - startCoord.y;
      const len = Math.sqrt(dx*dx + dy*dy);
      const angle = Math.atan2(dy, dx) * (180/Math.PI);
      
      const rungsCount = Math.floor(len / 6);
      
      // Cycle through primary playful colors for ladders
      const ladderColors = ['#4D96FF', '#FFD93D', '#FF6B6B'];
      const mainColor = ladderColors[index % ladderColors.length];
      
      lines.push(
        <g key={`ladder-${start}-${end}`} transform={`translate(${startCoord.x}, ${startCoord.y}) rotate(${angle})`}>
          {/* Thick Plastic Side Rails with cartoon outlines */}
          <line x1="0" y1="-2.5" x2={len} y2="-2.5" stroke="#333" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="0" y1="2.5" x2={len} y2="2.5" stroke="#333" strokeWidth="2.5" strokeLinecap="round" />
          
          <line x1="0" y1="-2.5" x2={len} y2="-2.5" stroke={mainColor} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="0" y1="2.5" x2={len} y2="2.5" stroke={mainColor} strokeWidth="1.8" strokeLinecap="round" />
          
          {/* Thick plastic Rungs */}
          {Array.from({length: rungsCount}).map((_, i) => (
             <g key={`rung-${i}`}>
               <line x1={(i+1)*6} y1="-2" x2={(i+1)*6} y2="2" stroke="#333" strokeWidth="2" />
               <line x1={(i+1)*6} y1="-2" x2={(i+1)*6} y2="2" stroke={mainColor} strokeWidth="1.2" />
             </g>
          ))}
        </g>
      );
    });

    // Cartoon Snakes
    Object.entries(SNAKES).forEach(([head, tail], index) => {
      const startCoord = getSquareCoordinates(Number(head));
      const endCoord = getSquareCoordinates(Number(tail));
      
      // Control points for bezier curve to make snake wavy
      const dx = endCoord.x - startCoord.x;
      const dy = endCoord.y - startCoord.y;
      
      // Calculate a normal vector for the wave (exaggerated for kids)
      const normalX = -dy * 0.4;
      const normalY = dx * 0.4;
      
      const midX = (startCoord.x + endCoord.x) / 2 + normalX;
      const midY = (startCoord.y + endCoord.y) / 2 + normalY;
      
      // Angle the head is facing (pointing slightly away from the body's incoming angle)
      const angleHead = Math.atan2(startCoord.y - midY, startCoord.x - midX) * (180/Math.PI);

      // Alternate between green and purple snakes
      const isPurple = index % 2 === 0;
      const snakeColor = isPurple ? '#A85CF9' : '#6BCB77';
      const snakePattern = isPurple ? 'url(#snakePolkaPurple)' : 'url(#snakePolka)';

      lines.push(
        <g key={`snake-${head}-${tail}`} className="cartoon-snake">
          {/* Flat Cartoon Drop Shadow and Black Outline */}
          <path
            d={`M ${startCoord.x} ${startCoord.y} Q ${midX} ${midY} ${endCoord.x} ${endCoord.y}`}
            fill="none"
            stroke="#333"
            strokeWidth="5"
            strokeLinecap="round"
            transform="translate(0.5, 0.5)"
          />
          {/* Big thick body */}
          <path
            d={`M ${startCoord.x} ${startCoord.y} Q ${midX} ${midY} ${endCoord.x} ${endCoord.y}`}
            fill="none"
            stroke={snakeColor}
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Polka Dots Overlay */}
          <path
            d={`M ${startCoord.x} ${startCoord.y} Q ${midX} ${midY} ${endCoord.x} ${endCoord.y}`}
            fill="none"
            stroke={snakePattern}
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Head Group rotated to face outward */}
          <g transform={`translate(${startCoord.x}, ${startCoord.y}) rotate(${angleHead})`}>
            {/* Outline */}
            <ellipse cx="0" cy="0" rx="3.5" ry="3.5" fill="#333" transform="translate(0, 0.4)" />
            {/* Base Rounded Head */}
            <ellipse cx="0" cy="0" rx="3.5" ry="3" fill={snakeColor} />
            
            {/* Big Googly Eyes */}
            {/* Left Eye */}
            <circle cx="1.5" cy="-1.5" r="1.2" fill="#fff" stroke="#333" strokeWidth="0.3" />
            <circle cx="1.8" cy="-1.5" r="0.6" fill="#333" />
            
            {/* Right Eye */}
            <circle cx="1.5" cy="1.5" r="1.2" fill="#fff" stroke="#333" strokeWidth="0.3" />
            <circle cx="1.8" cy="1.5" r="0.6" fill="#333" />
            
            {/* Cute Rounded Tongue */}
            <path d="M 3.2 0 Q 5.5 -1 5.5 0 Q 5.5 1 3.2 0" fill="#FF6B6B" stroke="#333" strokeWidth="0.2" />
          </g>
        </g>
      );
    });

    return lines;
  };

  return (
    <div className="board-container">
      {/* SVG Overlay */}
      <svg className="connections-overlay" width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ overflow: 'visible' }}>
        {renderSVGConnections()}
      </svg>
      
      {/* Grid */}
      <div className="grid-container">
        {board.flat().map((squareNum, idx) => {
          const row = Math.floor(idx / 10);
          const col = idx % 10;
          const isEvenSquare = (row + col) % 2 === 0;
          const property = properties[squareNum];
          const owner = property ? players.find(p => p.id === property.ownerId) : null;
          const isSpecial = squareNum === 1 || squareNum === 100;
          
          return (
            <div 
              key={squareNum} 
              className={`board-square ${isEvenSquare ? 'even' : 'odd'}`}
              style={owner ? { border: `4px solid ${owner.color}`, backgroundColor: `${owner.color}33`, boxShadow: `inset 0 0 10px ${owner.color}` } : {}}
            >
              <div className="square-num" style={{ position: 'absolute', top: '5px', left: '5px', fontWeight: '900', fontSize: '1.2rem', color: 'rgba(0,0,0,0.5)' }}>{squareNum}</div>
              
              {!isSpecial && !owner && (
                <div className="square-price" style={{ fontSize: '0.7rem', fontWeight: '900', color: '#666', marginTop: 'auto', background: 'rgba(255,255,255,0.7)', padding: '2px 4px', borderRadius: '4px' }}>
                  {squareNum * 2} 💰
                </div>
              )}
              {owner && (
                <div className="square-owner" style={{ fontSize: '0.8rem', fontWeight: '900', color: owner.color, marginTop: 'auto', background: 'rgba(255,255,255,0.9)', padding: '2px 4px', borderRadius: '4px', border: `1px solid ${owner.color}` }}>
                  Owned by {owner.name}
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {/* Tokens */}
      {children}
    </div>
  );
};

export default GameBoard;
