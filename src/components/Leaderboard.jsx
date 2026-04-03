import React, { useState, useEffect, useRef } from 'react';
import Peer from 'peerjs';
import { getRecords, mergeRecords } from '../utils/recordManager';

const Leaderboard = ({ onClose }) => {
  const [records, setRecords] = useState({});
  const [peerId, setPeerId] = useState('');
  const [joinId, setJoinId] = useState('');
  const [status, setStatus] = useState('');
  const peerRef = useRef(null);

  useEffect(() => {
    setRecords(getRecords());

    return () => {
      // Cleanup peer on unmount
      if (peerRef.current) {
        peerRef.current.destroy();
      }
    };
  }, []);

  const handleIncomingData = (data, conn) => {
    if (data.type === 'SYNC') {
      const merged = mergeRecords(data.payload);
      setRecords(merged);
      setStatus(`Successfully synced records with peer!`);

      // If we haven't sent our records back to them yet in this session, we can reply.
      // Easiest is to always reply with a SYNC_ACK to prevent infinite loops.
      conn.send({ type: 'SYNC_ACK', payload: getRecords() });
    } else if (data.type === 'SYNC_ACK') {
      const merged = mergeRecords(data.payload);
      setRecords(merged);
      setStatus(`Records fully synced!`);
    }
  };

  const setupPeerHost = () => {
    if (peerRef.current) peerRef.current.destroy();

    setStatus('Initializing Host...');
    const peer = new Peer();
    peerRef.current = peer;

    peer.on('open', (id) => {
      setPeerId(id);
      setStatus('Waiting for friend to connect...');
    });

    peer.on('connection', (conn) => {
      conn.on('data', (data) => handleIncomingData(data, conn));

      // Send our records as well
      conn.on('open', () => {
        conn.send({ type: 'SYNC', payload: getRecords() });
      });
    });

    peer.on('error', (err) => setStatus('Error: ' + err.message));
  };

  const connectToPeer = () => {
    if (!joinId.trim()) return;
    if (peerRef.current) peerRef.current.destroy();

    setStatus('Connecting to peer...');
    const peer = new Peer();
    peerRef.current = peer;

    peer.on('open', () => {
      const conn = peer.connect(joinId);

      conn.on('open', () => {
        setStatus('Connected! Sending records...');
        // Send our records immediately
        conn.send({ type: 'SYNC', payload: getRecords() });
      });

      conn.on('data', (data) => handleIncomingData(data, conn));
    });

    peer.on('error', (err) => setStatus('Error: ' + err.message));
  };

  const sortedPlayers = Object.entries(records).sort((a, b) => {
    // Sort by coins descending
    if (b[1].coins !== a[1].coins) return b[1].coins - a[1].coins;
    return b[1].wins - a[1].wins; // fallback to wins
  });

  return (
    <div className="leaderboard-overlay" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'white', zIndex: 9000, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4rem', overflowY: 'auto' }}>
      <h1 className="game-title leaderboard-title" style={{ color: '#333', fontSize: '3rem', webkitTextStroke: '0' }}>🌟 LEADERBOARD 🌟</h1>

      <div className="leaderboard-container" style={{ display: 'flex', gap: '4rem', width: '100%', maxWidth: '1000px', marginTop: '2rem' }}>

        {/* Left Side: The Records */}
        <div className="leaderboard-panel" style={{ flex: 1, background: '#E0F6FF', borderRadius: '20px', padding: '2rem', border: '5px solid #333' }}>
          <h2>Hall of Fame</h2>
          {sortedPlayers.length === 0 ? (
            <p style={{ fontSize: '1.2rem', color: '#666' }}>No records found. Play a game first!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              {sortedPlayers.map(([name, data], idx) => (
                <div key={name} style={{ display: 'flex', justifyContent: 'space-between', background: 'white', padding: '1rem', borderRadius: '12px', border: '3px solid #333', fontWeight: 'bold' }}>
                  <span style={{ fontSize: '1.2rem' }}>#{idx + 1} {name}</span>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <span style={{ color: '#FFD93D', textShadow: '1px 1px 0 #333' }}>💰 {data.coins}</span>
                    <span style={{ color: '#FF6B6B' }}>🏆 {data.wins} Wins</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: WebRTC Sync */}
        <div className="leaderboard-panel" style={{ flex: 1, background: '#FFF6E0', borderRadius: '20px', padding: '2rem', border: '5px solid #333', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h2>WebRTC Sync</h2>
          <p>Sync your local records directly with a friend via Peer-to-Peer! No servers required.</p>

          <div style={{ padding: '1rem', background: 'white', border: '3px solid #333', borderRadius: '12px' }}>
            <h3>Step 1: Host Sync</h3>
            <button className="btn btn-primary" onClick={setupPeerHost} style={{ width: '100%' }}>Create Sync Room</button>
            {peerId && (
              <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                <div style={{ fontSize: '0.9rem', color: '#666' }}>Your ID to share:</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '900', letterSpacing: '2px', background: '#f5f5f5', padding: '0.5rem', borderRadius: '8px', userSelect: 'all' }}>
                  {peerId}
                </div>
              </div>
            )}
          </div>

          <div style={{ padding: '1rem', background: 'white', border: '3px solid #333', borderRadius: '12px' }}>
            <h3>Step 2: Join Friend</h3>
            <input
              type="text"
              className="setup-input"
              placeholder="Paste Friend's ID"
              value={joinId}
              onChange={(e) => setJoinId(e.target.value)}
              style={{ marginBottom: '1rem' }}
            />
            <button className="btn btn-secondary" onClick={connectToPeer} style={{ width: '100%' }}>Connect & Sync</button>
          </div>

          {status && (
            <div style={{ padding: '1rem', background: '#333', color: '#fff', borderRadius: '12px', textAlign: 'center', fontWeight: 'bold' }}>
              {status}
            </div>
          )}
        </div>

      </div>

      <button className="btn" onClick={onClose} style={{ marginTop: '3rem' }}>Back to Menu</button>
    </div>
  );
};

export default Leaderboard;
