import React from 'react';

const getRotations = (value) => {
  switch (value) {
    case 1: return { rx: 1080, ry: 1080 };
    case 2: return { rx: 990, ry: 1080 }; // Top
    case 3: return { rx: 1080, ry: 990 }; // Right
    case 4: return { rx: 1080, ry: 1170 }; // Left
    case 5: return { rx: 1170, ry: 1080 }; // Bottom
    case 6: return { rx: 1260, ry: 1080 }; // Back
    default: return { rx: 1080, ry: 1080 };
  }
};

const Dot = () => <div className="dice-dot"></div>;

const Face = ({ number }) => {
  return (
    <div className={`dice-face dice-face-${number}`}>
      {Array.from({ length: number }).map((_, i) => <Dot key={i} />)}
    </div>
  );
};

const Dice = ({ value, isRolling, onRoll, disabled }) => {
  const { rx, ry } = getRotations(value);
  
  return (
    <div className={`dice-wrapper ${disabled ? 'disabled' : ''}`} onClick={disabled ? undefined : onRoll}>
      <div 
        className={`dice-3d ${isRolling ? 'rolling' : ''}`}
        style={{ '--rx': `${rx}deg`, '--ry': `${ry}deg` }}
      >
        <Face number={1} />
        <Face number={2} />
        <Face number={3} />
        <Face number={4} />
        <Face number={5} />
        <Face number={6} />
      </div>
      {isRolling && <div className="dice-shadow"></div>}
    </div>
  );
};

export default Dice;
