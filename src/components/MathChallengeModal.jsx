import React, { useState, useEffect } from 'react';
import { generateMathProblem } from '../utils/mathGenerator';
import { playSound } from '../utils/audioEngine';

const MathChallengeModal = ({ pendingAction, handleTransaction }) => {
  const [problem, setProblem] = useState(null);
  const [inputVal, setInputVal] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [timeLeft, setTimeLeft] = useState(15);

  useEffect(() => {
    if (pendingAction?.type === 'MATH') {
      setProblem(generateMathProblem());
      setInputVal('');
      setFeedback(null);
      setTimeLeft(15);
    }
  }, [pendingAction]);

  useEffect(() => {
    if (feedback !== null || timeLeft <= 0 || !problem) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, feedback, problem]);

  useEffect(() => {
    if (timeLeft === 0 && feedback === null) {
      setFeedback('timeout');
      playSound('snake');
      setTimeout(() => {
        handleTransaction(pendingAction, false);
      }, 1500);
    }
  }, [timeLeft, feedback, pendingAction, handleTransaction]);

  if (!pendingAction || pendingAction.type !== 'MATH' || !problem) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (feedback !== null) return; // Prevent double submit

    const isCorrect = parseInt(inputVal) === problem.answer;
    setFeedback(isCorrect ? 'correct' : 'incorrect');

    if (isCorrect) {
      playSound('win');
    } else {
      playSound('snake');
    }

    // Wait a second to show feedback before proceeding
    setTimeout(() => {
      handleTransaction(pendingAction, isCorrect);
    }, 1500);
  };

  return (
    <div className="modal-overlay">
      <div className="transaction-modal math-challenge-modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>Bonus Challenge!</h2>
          <div className="timer-display" style={{ fontSize: '1.8rem', fontWeight: '900', color: timeLeft <= 5 ? '#FF6B6B' : 'white', WebkitTextStroke: '2px #333', textShadow: '4px 4px 0px #333' }}>
            ⏱️ {timeLeft}s
          </div>
        </div>
        
        <div className="edu-tooltip">
          Answer correctly to earn <strong>+50 Coins</strong> before deciding to buy this property!
        </div>

        <div className="math-box">
          <h3>Solve This:</h3>
          <form className="math-equation" onSubmit={handleSubmit}>
            <span>{problem.question}</span>
            <span className="operator">=</span>
            <input 
              type="number" 
              className="math-input"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              disabled={feedback !== null}
              autoFocus
            />
          </form>
        </div>

        {feedback === 'correct' && (
          <div className="feedback-message text-green animate-bounce">
            Awesome! +50 Coins!
          </div>
        )}
        
        {feedback === 'incorrect' && (
          <div className="feedback-message text-red">
            Oops! The answer was {problem.answer}. Better luck next time!
          </div>
        )}

        {feedback === 'timeout' && (
          <div className="feedback-message text-red">
            Time's Up! The answer was {problem.answer}.
          </div>
        )}

        <div className="modal-actions">
          <button 
            className="btn btn-primary" 
            onClick={handleSubmit}
            disabled={feedback !== null || inputVal === ''}
          >
            Submit Answer
          </button>
          {feedback === null && (
            <button className="btn btn-secondary" onClick={() => handleTransaction(pendingAction, false)}>
              Skip Challenge
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MathChallengeModal;
