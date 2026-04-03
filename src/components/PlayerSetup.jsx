import React, { useState } from 'react';
import { Cat, Dog, Skull, Zap, Ghost, Rocket, User, Bot } from 'lucide-react';
import { playSound } from '../utils/audioEngine';

export const AVATAR_ICONS = { User: User, Cat: Cat, Dog: Dog, Skull: Skull, Zap: Zap, Ghost: Ghost, Rocket: Rocket };
const DEFAULT_COLORS = ['#FF0000', '#0000FF', '#6BCB77', '#FFD93D'];
const DEFAULT_AVATARS = ['Zap', 'Skull', 'Ghost', 'Rocket'];

const PlayerSetup = ({ mode, onStart, onCancel }) => {
  const isSolo = mode === 'solo';
  const numPlayers = isSolo ? 2 : parseInt(mode[0]);

  const [playersConfig, setPlayersConfig] = useState(
    Array.from({ length: numPlayers }, (_, i) => ({
      id: i + 1,
      name: (isSolo && i === 1) ? 'Robot' : `Player ${i + 1}`,
      color: DEFAULT_COLORS[i],
      avatar: (isSolo && i === 1) ? 'Bot' : DEFAULT_AVATARS[i],
      isBot: isSolo && i === 1,
      pos: 1
    }))
  );

  const updatePlayer = (index, updates) => {
    const newConfig = [...playersConfig];
    newConfig[index] = { ...newConfig[index], ...updates };
    setPlayersConfig(newConfig);
  };

  const handleStart = () => {
    playSound('click');
    // Sanitize names
    const finalPlayers = playersConfig.map((p, i) => ({
      ...p,
      name: p.name.trim() || (p.isBot ? 'Robot' : `Player ${i + 1}`)
    }));
    onStart(finalPlayers);
  };

  const renderConfig = (p, index) => (
    <div key={p.id} className="setup-card" style={{ borderColor: p.color }}>
      <h3 style={{ color: p.color, textShadow: '1px 1px 0 #333' }}>
        {index === 0 ? 'Player 1' : p.isBot ? 'Bot (AI)' : `Player ${index + 1}`}
      </h3>
      
      <div className="form-group">
        <label>Display Name</label>
        <input 
          type="text" 
          value={p.name} 
          disabled={p.isBot}
          onChange={e => updatePlayer(index, { name: e.target.value })} 
          maxLength={12}
          className="setup-input"
        />
      </div>

      <div className="form-group">
        <label>Token Color</label>
        <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
          <input 
            type="color" 
            value={p.color} 
            disabled={p.isBot}
            onChange={e => updatePlayer(index, { color: e.target.value })} 
            className="color-picker"
          />
          <span style={{ color: p.color, fontWeight: 'bold' }}>{p.color.toUpperCase()}</span>
        </div>
      </div>

      <div className="form-group">
        <label>Avatar</label>
        <div className="avatar-grid">
          {p.isBot ? (
            <div className="avatar-btn selected" style={{ borderColor: p.color }}>
              <Bot size={32} color={p.color} />
            </div>
          ) : (
            Object.keys(AVATAR_ICONS).map(iconName => {
              const Icon = AVATAR_ICONS[iconName];
              const isSelected = p.avatar === iconName;
              return (
                <button 
                  key={iconName} 
                  className={`avatar-btn ${isSelected ? 'selected' : ''}`}
                  style={{ borderColor: isSelected ? p.color : 'transparent' }}
                  onClick={() => { playSound('click'); updatePlayer(index, { avatar: iconName }); }}
                >
                  <Icon size={32} color={isSelected ? p.color : '#333'} />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="setup-wrapper" style={{ width: numPlayers > 2 ? '1200px' : 'auto', maxWidth: '95vw', padding: numPlayers > 2 ? '2rem' : '4rem' }}>
      <h1 className="game-title" style={{ fontSize: '4rem', margin: '0 0 1rem 0' }}>LOBBY</h1>
      <p style={{ color: '#333', marginBottom: '3rem', fontSize: '1.2rem', fontWeight: 900 }}>
        Pick your characters!
      </p>
      
      <div className="setup-cards-row" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '2rem' }}>
        {playersConfig.map((p, index) => renderConfig(p, index))}
      </div>
      
      <div className="setup-actions">
         <button className="btn btn-secondary" onClick={() => { playSound('click'); onCancel(); }}>BACK</button>
         <button className="btn btn-primary" onClick={handleStart}>START MATCH</button>
      </div>
    </div>
  );
};

export default PlayerSetup;
