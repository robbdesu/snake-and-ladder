import React, { useState, useEffect } from 'react';
import GameBoard from './components/GameBoard';
import Token from './components/Token';
import Dice from './components/Dice';
import PlayerSetup from './components/PlayerSetup';
import { useGameEngine } from './hooks/useGameEngine';
import { playSound } from './utils/audioEngine';
import EduTransactionModal from './components/EduTransactionModal';
import MathChallengeModal from './components/MathChallengeModal';
import Leaderboard from './components/Leaderboard';
import NetworkLobby from './components/NetworkLobby';
import { networkEngine } from './utils/networkEngine';

function App() {
  const {
    players,
    turn,
    diceValue,
    isRolling,
    isAnimating,
    winner,
    gameMode,
    rollDice,
    startGame,
    resetGame,
    properties,
    pendingAction,
    handleTransaction,
    forceSyncState
  } = useGameEngine();

  const [setupMode, setSetupMode] = useState(null); // 'solo' | '2p' | '3p' | '4p' | 'online'
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  useEffect(() => {
    networkEngine.onStateSync = (state) => {
      forceSyncState(state);
    };
  }, [forceSyncState]);

  const renderContent = () => {
    if (showLeaderboard) {
      return <Leaderboard onClose={() => setShowLeaderboard(false)} />;
    }

    if (!gameMode && !setupMode) {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', width: '100%' }}>
          <div className="main-menu" style={{ gap: '1rem', width: '400px' }}>
            <h1 className="game-title" style={{ fontSize: '3rem' }}>SNAKES & LADDERS</h1>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => { playSound('click'); setSetupMode('solo'); }}>
              Solo vs Bot
            </button>
            <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => { playSound('click'); setSetupMode('2p'); }}>
              2 Players
            </button>
            <button className="btn btn-secondary" style={{ width: '100%', background: '#6BCB77' }} onClick={() => { playSound('click'); setSetupMode('3p'); }}>
              3 Players
            </button>
            <button className="btn btn-secondary" style={{ width: '100%', background: '#A85CF9' }} onClick={() => { playSound('click'); setSetupMode('4p'); }}>
              4 Players
            </button>
            <button className="btn btn-primary" style={{ width: '100%', background: '#FF4500' }} onClick={() => { playSound('click'); setSetupMode('online'); }}>
              🌐 Online Multiplayer
            </button>
            <button className="btn btn-secondary" style={{ width: '100%', background: '#FFD93D', color: '#333' }} onClick={() => { playSound('click'); setShowLeaderboard(true); }}>
              🌟 View Leaderboard 🌟
            </button>
          </div>
        </div>
      );
    }

    if (setupMode === 'online') {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', width: '100%' }}>
          <NetworkLobby 
            onStartGame={(players) => {
              setSetupMode(null);
              startGame('online', players);
            }} 
            onCancel={() => setSetupMode(null)} 
          />
        </div>
      );
    }

    if (setupMode && !gameMode) {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', width: '100%' }}>
          <PlayerSetup
            mode={setupMode}
            onStart={(customPlayers) => startGame(setupMode, customPlayers)}
            onCancel={() => setSetupMode(null)}
          />
        </div>
      );
    }

    return (
      <div className="app-container">
        {pendingAction && pendingAction.type === 'MATH' && (
          <MathChallengeModal
            pendingAction={pendingAction} 
            handleTransaction={handleTransaction} 
          />
        )}
        {pendingAction && (pendingAction.type === 'BUY' || pendingAction.type === 'RENT') && (
          <EduTransactionModal 
            pendingAction={pendingAction} 
            players={players} 
            handleTransaction={handleTransaction} 
          />
        )}
        <div className="game-interface">

          <GameBoard properties={properties} players={players}>
            {players.map(p => (
              <Token key={p.id} player={p} isCurrentTurn={turn === p.id - 1 && !winner} />
            ))}
          </GameBoard>

          <div className="controls-panel">
            <button className="btn" onClick={() => { playSound('click'); resetGame(); setSetupMode(null); }}>
              Quit Game
            </button>

            <div className="turn-indicator-box" style={{ gap: '1rem' }}>
              {players.map((p, idx) => {
                const isActive = turn === idx;
                return (
                  <div key={p.id} className={`status-indicator ${isActive ? 'active' : ''}`} style={{ flexDirection: 'column', alignItems: 'center', padding: players.length > 2 ? '0.8rem' : '1.5rem', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%', justifyContent: 'center' }}>
                      <div className="turn-dot" style={{ backgroundColor: p.color, color: p.color, width: players.length > 2 ? '15px' : '20px', height: players.length > 2 ? '15px' : '20px' }}></div>
                      <span style={{ fontWeight: 'bold', fontSize: players.length > 2 ? '0.9rem' : '1rem' }}>{p.name} {p.isBot ? '(Bot)' : ''}</span>
                    </div>

                    <div className="balance-display" style={{ fontWeight: 'bold', color: p.color }}>
                      💰 {p.balance} Coins
                    </div>

                    {/* Dice for this player! */}
                    <div style={{
                      marginTop: players.length > 2 ? '0.5rem' : '1rem',
                      transform: players.length > 2 ? 'scale(0.8)' : 'scale(1)',
                      opacity: isActive ? 1 : 0.2,
                      pointerEvents: isActive ? 'auto' : 'none',
                      transition: 'all 0.3s ease'
                    }}>
                      <Dice
                        value={isActive ? diceValue : 1}
                        isRolling={isActive && isRolling}
                        onRoll={isActive && !p.isBot ? rollDice : undefined}
                        disabled={!isActive || isRolling || isAnimating || p.isBot}
                      />
                    </div>
                    {isActive && !isRolling && !isAnimating && !p.isBot && <div style={{ fontSize: '0.8rem', marginTop: '0.5rem', opacity: 0.8 }}>Your Turn to Roll</div>}
                    {isActive && p.isBot && <div style={{ fontSize: '0.8rem', marginTop: '0.5rem', opacity: 0.8 }}>Thinking...</div>}
                    {isActive && isRolling && <div style={{ fontSize: '0.8rem', marginTop: '0.5rem', opacity: 0.8 }}>Rolling...</div>}
                  </div>
                );
              })}
            </div>

            {winner && (
              <div className="winner-banner">
                <div>{players.find(p => p.id === winner)?.name?.toUpperCase()} WINS!</div>
                <div style={{ fontSize: '1.2rem', marginTop: '0.5rem' }}>WITH {players.find(p => p.id === winner)?.balance} COINS!</div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {renderContent()}
      <div className="watermark" style={{ position: 'fixed', bottom: '20px', right: '20px', fontSize: '1.5rem', fontWeight: 900, color: 'rgba(51, 51, 51, 0.4)', userSelect: 'none', zIndex: 9999 }}>
        orewarobbi:3
      </div>
    </>
  );
}

export default App;
