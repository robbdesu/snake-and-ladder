import { useState, useCallback, useEffect, useRef } from 'react';
import { SNAKES, LADDERS } from '../utils/gameConstants';
import { playSound, initAudio } from '../utils/audioEngine';
import { saveRecord } from '../utils/recordManager';
import { networkEngine } from '../utils/networkEngine';

const ANIMATION_DELAY = 1500;
const STEP_DELAY = 300; // ms per step for jumping animation

export const useGameEngine = () => {
  const [players, setPlayers] = useState([
    { id: 1, pos: 1, color: '#FF0000', isBot: false, name: 'Player 1', avatar: 'Zap', balance: 500 },
    { id: 2, pos: 1, color: '#0000FF', isBot: true, name: 'Robot', avatar: 'Bot', balance: 500 }
  ]);
  const [properties, setProperties] = useState({});
  const [pendingAction, setPendingAction] = useState(null);
  
  const [turn, setTurn] = useState(0); // 0 or 1
  const [diceValue, setDiceValue] = useState(1);
  const [isRolling, setIsRolling] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [winner, setWinner] = useState(null);
  const [gameMode, setGameMode] = useState(null); // 'solo' | '2p' | null

  // Keep references to avoid stale closures inside intervals/timeouts 
  // without thrashing useEffect dependencies.
  const stateRef = useRef({ turn, players, properties });
  useEffect(() => {
    stateRef.current = { turn, players, properties };
  }, [turn, players, properties]);

  const handleTransaction = useCallback((action, accept) => {
    if (networkEngine.isClient) {
      networkEngine.sendAction({ type: 'TRANSACTION', payload: { action, accept } });
      return;
    }

    // Process the transaction
    if (!action) return;
    
    let isMathTransition = false;

    setPlayers(prev => {
      const nextPlayers = prev.map(p => ({ ...p }));
      const currentPlayer = nextPlayers.find(p => p.id === action.playerId);
      
      if (action.type === 'BUY' && accept) {
        currentPlayer.balance -= action.amount;
        setProperties(props => ({
          ...props,
          [action.squareIndex]: { ownerId: action.playerId, cost: action.amount, rent: Math.floor(action.amount / 2) }
        }));
        playSound('win'); // Cha-ching or similar
      } else if (action.type === 'RENT') {
        const owner = nextPlayers.find(p => p.id === action.ownerId);
        const actualRent = Math.min(currentPlayer.balance, action.amount); // Can't pay more than you have
        currentPlayer.balance -= actualRent;
        if (owner) owner.balance += actualRent;
        playSound('snake'); // Aww sound
      } else if (action.type === 'MATH') {
        if (accept) {
          currentPlayer.balance += 50;
        }
        isMathTransition = true;
      }
      return nextPlayers;
    });

    if (isMathTransition) {
      setPendingAction({
        type: 'BUY',
        playerId: action.playerId,
        amount: action.amount,
        squareIndex: action.squareIndex,
        currentBalance: action.currentBalance + (accept ? 50 : 0)
      });
    } else {
      setPendingAction(null);
      setTurn(t => (t + 1) % stateRef.current.players.length);
    }
  }, []);

  const checkInteractions = useCallback((playerIndex, finalPos) => {
    let newPos = finalPos;
    if (newPos > 100) newPos = 100;

    let hasInteraction = Boolean(SNAKES[newPos] || LADDERS[newPos]);
    
    if (SNAKES[newPos]) {
      playSound('snake');
      newPos = SNAKES[newPos];
    } else if (LADDERS[newPos]) {
      playSound('climb');
      newPos = LADDERS[newPos];
    }

    if (hasInteraction) {
      setPlayers(prev => {
        // Deep clone to ensure React catches the update and triggers transition
        const newPlayers = prev.map(p => ({ ...p }));
        newPlayers[playerIndex].pos = newPos;
        return newPlayers;
      });
    }

    // Delay before interacting with properties or changing turn
    setTimeout(() => {
      setIsAnimating(false);
      const posCheck = hasInteraction ? newPos : finalPos;
      
      if (posCheck === 100) {
        playSound('win');
        // Bonus +300 for finishing first
        setPlayers(prev => {
          const next = prev.map(p => ({ ...p }));
          next[playerIndex].balance += 300;
          // Determine winner by highest balance
          const richest = [...next].sort((a, b) => b.balance - a.balance)[0];
          setWinner(richest.id);
          
          // Save the record to local storage (WebRTC integration)
          saveRecord(richest.name, { win: true, coins: richest.balance });
          
          return next;
        });
      } else if (posCheck > 1 && posCheck < 100) {
        // Handle Property
        const currentPlayer = stateRef.current.players[playerIndex];
        const property = stateRef.current.properties[posCheck];
        const cost = posCheck * 2;
        
        if (property) {
          if (property.ownerId !== currentPlayer.id) {
            // Pay Rent
            setPendingAction({
              type: 'RENT',
              playerId: currentPlayer.id,
              ownerId: property.ownerId,
              amount: property.rent,
              squareIndex: posCheck,
              currentBalance: currentPlayer.balance
            });
          } else {
            // Already owns it
            setTurn(t => (t + 1) % stateRef.current.players.length);
          }
        } else {
          // Unowned - trigger math challenge first
          setPendingAction({
            type: 'MATH',
            playerId: currentPlayer.id,
            amount: cost,
            squareIndex: posCheck,
            currentBalance: currentPlayer.balance
          });
        }
      } else {
        setTurn(t => (t + 1) % stateRef.current.players.length);
      }
    }, hasInteraction ? ANIMATION_DELAY : 200);
  }, []);

  const movePlayer = useCallback((steps) => {
    setIsAnimating(true);
    let currentStep = 0;
    
    const currentTurn = stateRef.current.turn;
    const startingPos = stateRef.current.players[currentTurn].pos;
    
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep <= steps && startingPos + currentStep <= 100) {
        playSound('move');
        setPlayers(prev => {
          const nextPlayers = prev.map(p => ({ ...p }));
          nextPlayers[currentTurn].pos = startingPos + currentStep;
          return nextPlayers;
        });
      } else {
        clearInterval(interval);
        setTimeout(() => checkInteractions(currentTurn, startingPos + steps), STEP_DELAY);
      }
    }, STEP_DELAY);
  }, [checkInteractions]);

  const rollDice = useCallback(() => {
    if (networkEngine.isClient) {
      networkEngine.sendAction({ type: 'ROLL', payload: {} });
      return;
    }

    if (isRolling || isAnimating || winner || gameMode === null) return;
    
    initAudio();
    playSound('roll');
    
    setIsRolling(true);
    // Simulate random dice 1-6
    const roll = Math.floor(Math.random() * 6) + 1;
    setDiceValue(roll);
    
    setTimeout(() => {
      setIsRolling(false);
      movePlayer(roll);
    }, ANIMATION_DELAY);
  }, [isRolling, isAnimating, winner, gameMode, movePlayer]);

  const startGame = (mode, customPlayers) => {
    initAudio();
    setGameMode(mode);
    
    if (customPlayers) {
      setPlayers(customPlayers.map(p => ({ ...p, balance: 500 })));
    } else {
      setPlayers([
        { id: 1, pos: 1, color: '#FF0000', isBot: false, name: 'Player 1', avatar: 'Zap', balance: 500 },
        { id: 2, pos: 1, color: '#0000FF', isBot: mode === 'solo', name: mode === 'solo' ? 'Robot' : 'Player 2', avatar: mode === 'solo' ? 'Bot' : 'Skull', balance: 500 }
      ]);
    }
    
    setTurn(0);
    setWinner(null);
    setDiceValue(1);
    setIsRolling(false);
    setIsAnimating(false);
    setProperties({});
    setPendingAction(null);
  };

  const resetGame = () => {
    setGameMode(null);
    setWinner(null);
    setTurn(0);
    // Reset positions back to 1, but retain names/avatars/colors
    setPlayers(prev => prev.map(p => ({ ...p, pos: 1, balance: 500 })));
    setIsRolling(false);
    setIsAnimating(false);
    setProperties({});
    setPendingAction(null);
  };

  // Bot logic
  useEffect(() => {
    // If it's Player 2's turn and they are a Bot, schedule a roll automatically
    if (gameMode && turn === 1 && players[1].isBot && !isRolling && !isAnimating && !winner && !pendingAction) {
      const waitTime = Math.random() * 1000 + 1000;
      const botTimer = setTimeout(() => {
        rollDice();
      }, waitTime);
      return () => clearTimeout(botTimer);
    }

    // Bot handles transactions automatically
    if (gameMode && pendingAction && pendingAction.playerId === players[1].id && players[1].isBot) {
      const waitTime = Math.random() * 1000 + 1000;
      const botActionTimer = setTimeout(() => {
        if (pendingAction.type === 'MATH') {
          // Bot answers correctly 80% of the time, skipping wait time visually to the player
          const isCorrect = Math.random() < 0.8;
          handleTransaction(pendingAction, isCorrect);
        } else {
          handleTransaction(pendingAction, true);
        }
      }, waitTime);
      return () => clearTimeout(botActionTimer);
    }
  }, [turn, isRolling, isAnimating, winner, players, rollDice, gameMode, pendingAction, handleTransaction]);

  // Network Host State Sync Loop
  useEffect(() => {
    if (networkEngine.isHost && gameMode === 'online') {
      networkEngine.broadcastState({
        players,
        turn,
        diceValue,
        isRolling,
        isAnimating,
        winner,
        properties,
        pendingAction
      });
    }
  }, [players, turn, diceValue, isRolling, isAnimating, winner, properties, pendingAction, gameMode]);

  // Network Host Action Listener
  useEffect(() => {
    if (networkEngine.isHost && gameMode === 'online') {
      networkEngine.onActionReceived = (data) => {
        if (data.type === 'ROLL') {
          rollDice();
        } else if (data.type === 'TRANSACTION') {
          handleTransaction(data.payload.action, data.payload.accept);
        }
      };
    }
  }, [rollDice, handleTransaction, gameMode]);

  const forceSyncState = useCallback((state) => {
    setPlayers(state.players);
    setTurn(state.turn);
    setDiceValue(state.diceValue);
    setIsRolling(state.isRolling);
    setIsAnimating(state.isAnimating);
    setWinner(state.winner);
    setProperties(state.properties);
    setPendingAction(state.pendingAction);
  }, []);

  return {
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
  };
};
