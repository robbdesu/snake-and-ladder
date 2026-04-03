import Peer from 'peerjs';

class NetworkEngine {
  constructor() {
    this.peer = null;
    this.connections = [];
    this.isHost = false;
    this.isClient = false;
    this.peerId = null;

    this.onStateSync = null; // Called when Client receives State
    this.onActionReceived = null; // Called when Host receives Action
    this.onPlayerJoined = null; // Called when Host gets a new player
  }

  // --- HOST METHODS ---
  hostGame(onReady) {
    this.isHost = true;
    this.isClient = false;
    this.peer = new Peer();
    
    this.peer.on('open', (id) => {
      this.peerId = id;
      console.log('Host ID:', id);
      if (onReady) onReady(id);
    });

    this.peer.on('connection', (conn) => {
      this.connections.push(conn);
      console.log('Client connected:', conn.peer);
      
      conn.on('data', (data) => {
        if (data.type === 'ACTION' && this.onActionReceived) {
          this.onActionReceived(data.payload);
        }
      });

      conn.on('open', () => {
        if (this.onPlayerJoined) this.onPlayerJoined(conn.peer);
      });
    });
  }

  broadcastState(state) {
    if (!this.isHost) return;
    const payload = { type: 'STATE_SYNC', state };
    this.connections.forEach(conn => {
      if (conn.open) {
        conn.send(payload);
      }
    });
  }

  // --- CLIENT METHODS ---
  joinGame(hostId, onConnected, onError) {
    this.isClient = true;
    this.isHost = false;
    this.peer = new Peer();

    this.peer.on('open', () => {
      const conn = this.peer.connect(hostId);
      this.connections = [conn];

      conn.on('open', () => {
        console.log('Connected to Host!');
        if (onConnected) onConnected();
      });

      conn.on('data', (data) => {
        if (data.type === 'STATE_SYNC' && this.onStateSync) {
          this.onStateSync(data.state);
        }
      });

      conn.on('error', (err) => {
        if (onError) onError(err);
      });
    });

    this.peer.on('error', (err) => {
      if (onError) onError(err);
    });
  }

  sendAction(action) {
    if (!this.isClient || this.connections.length === 0) return;
    const conn = this.connections[0];
    if (conn.open) {
      conn.send({ type: 'ACTION', payload: action });
    }
  }

  destroy() {
    if (this.peer) {
      this.peer.destroy();
      this.peer = null;
    }
    this.connections = [];
    this.isHost = false;
    this.isClient = false;
  }
}

export const networkEngine = new NetworkEngine();
