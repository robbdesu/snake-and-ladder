import React, { useState, useEffect } from 'react';
import { networkEngine } from '../utils/networkEngine';
import { playSound } from '../utils/audioEngine';

const NetworkLobby = ({ onStartGame, onCancel }) => {
  const [role, setRole] = useState(null); // 'host' or 'client'
  const [hostId, setHostId] = useState('');
  const [joinIdInput, setJoinIdInput] = useState('');
  const [status, setStatus] = useState('');
  const [connectedClients, setConnectedClients] = useState([]);

  // Default Host Player + Empty slots
  const [lobbyPlayers, setLobbyPlayers] = useState([
    { id: 1, name: 'Host Player', color: '#FF0000', isBot: false, avatar: 'Zap' }
  ]);

  useEffect(() => {
    return () => {
      // If we exit lobby without starting, cleanup
      networkEngine.onPlayerJoined = null;
    };
  }, []);

  const handleCreateRoom = () => {
    playSound('click');
    setRole('host');
    setStatus('Creating room...');
    networkEngine.hostGame((id) => {
      setHostId(id);
      setStatus('Waiting for players to join...');
    });

    networkEngine.onPlayerJoined = (clientId) => {
      playSound('climb');
      setLobbyPlayers(prev => {
        if (prev.length >= 4) return prev; // max 4
        // Automatically assign color
        const colors = ['#FF0000', '#4D96FF', '#6BCB77', '#FFD93D'];
        const pNum = prev.length + 1;
        return [...prev, {
          id: pNum,
          name: `Player ${pNum}`,
          color: colors[pNum - 1],
          isBot: false,
          avatar: 'Skull'
        }];
      });
    };
  };

  const handleJoinRoom = () => {
    if (!joinIdInput.trim()) return;
    playSound('click');
    setRole('client');
    setStatus('Connecting to host...');
    
    networkEngine.joinGame(joinIdInput, () => {
      setStatus('Connected! Waiting for Host to start the game...');
      
      // Listen for Host dispatching GAME_START
      networkEngine.connections[0].on('data', (data) => {
        if (data.type === 'GAME_START') {
          playSound('win');
          onStartGame(data.payload); // This triggers App to enter gameMode
        }
      });
    }, (err) => {
      setStatus('Connection Failed: ' + err.message);
      setRole(null);
    });
  };

  const handleStartByHost = () => {
    playSound('win');
    // Tell clients to start
    const payload = { type: 'GAME_START', payload: lobbyPlayers };
    networkEngine.connections.forEach(conn => {
      if (conn.open) conn.send(payload);
    });
    // Start locally
    onStartGame(lobbyPlayers);
  };

  const abort = () => {
    playSound('click');
    networkEngine.destroy();
    onCancel();
  };

  if (!role) {
    return (
      <div className="setup-wrapper">
        <h2 className="game-title" style={{ fontSize: '2.5rem', color: '#333', webkitTextStroke: '0' }}>🌐 ONLINE MULTIPLAYER</h2>
        <div style={{ display: 'flex', gap: '2rem', marginTop: '2rem' }}>
          <div className="setup-card" style={{ alignItems: 'center' }}>
            <h3>Create a Game</h3>
            <p style={{ textAlign: 'center' }}>Host a game and share your Room ID with up to 3 friends.</p>
            <button className="btn btn-primary" onClick={handleCreateRoom}>Host Game</button>
          </div>
          <div className="setup-card" style={{ alignItems: 'center' }}>
            <h3>Join a Friend</h3>
            <p style={{ textAlign: 'center' }}>Have a Room ID? Paste it below to connect directly to their game.</p>
            <input 
              type="text" 
              className="setup-input" 
              placeholder="Paste ID here..." 
              value={joinIdInput}
              onChange={(e) => setJoinIdInput(e.target.value)}
            />
            <button className="btn btn-secondary" onClick={handleJoinRoom}>Join Game</button>
          </div>
        </div>
        <button className="btn" onClick={abort} style={{ marginTop: '3rem' }}>Back</button>
      </div>
    );
  }

  if (role === 'host') {
    return (
      <div className="setup-wrapper">
        <h2 style={{ fontSize: '2rem', color: '#333' }}>Host Lobby</h2>
        <div style={{ background: '#f5f5f5', padding: '1rem 2rem', borderRadius: '12px', marginBottom: '2rem', textAlign: 'center' }}>
          <div>Share this ID with your friends:</div>
          <div style={{ fontSize: '2rem', fontWeight: '900', letterSpacing: '2px', color: '#A85CF9', userSelect: 'all' }}>
            {hostId || 'Generating...'}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', maxWidth: '400px' }}>
          <h3>Connected Players ({lobbyPlayers.length}/4)</h3>
          {lobbyPlayers.map(p => (
            <div key={p.id} style={{ padding: '1rem', border: `3px solid ${p.color}`, borderRadius: '12px', background: `${p.color}22`, fontWeight: 'bold' }}>
              {p.name} {p.id === 1 ? '(You)' : ''}
            </div>
          ))}
        </div>

        <div className="setup-actions" style={{ marginTop: '3rem' }}>
          <button className="btn btn-primary" onClick={handleStartByHost} disabled={lobbyPlayers.length < 2}>
            Start Game
          </button>
          <button className="btn" onClick={abort}>Cancel</button>
        </div>
      </div>
    );
  }

  if (role === 'client') {
    return (
      <div className="setup-wrapper">
        <h2 style={{ fontSize: '2rem', color: '#333' }}>Connecting...</h2>
        <div style={{ padding: '2rem', background: '#E0F6FF', borderRadius: '20px', border: '4px solid #333', marginTop: '2rem', textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{status}</div>
          <div className="spinner" style={{ margin: '2rem auto', width: '50px', height: '50px', border: '5px solid #ccc', borderTopColor: '#333', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        </div>
        <button className="btn" onClick={abort} style={{ marginTop: '3rem' }}>Disconnect</button>
      </div>
    );
  }

  return null;
};

export default NetworkLobby;
