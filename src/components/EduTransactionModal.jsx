import React from 'react';

const EduTransactionModal = ({ pendingAction, players, handleTransaction }) => {
  if (!pendingAction) return null;

  const { type, amount, squareIndex, currentBalance, ownerId } = pendingAction;
  const isBuy = type === 'BUY';
  
  const owner = players.find(p => p.id === ownerId);
  const newBalance = isBuy ? currentBalance - amount : currentBalance - Math.min(currentBalance, amount);

  return (
    <div className="modal-overlay">
      <div className="transaction-modal">
        <h2 className={isBuy ? 'text-green' : 'text-red'}>
          {isBuy ? 'Invest in Property!' : 'Pay Rent!'}
        </h2>
        
        <div className="edu-tooltip">
          {isBuy 
            ? "Investing means spending money now to own a space. If others land here, they pay YOU rent!"
            : `Oh no! ${owner?.name} owns this space! Rent is money you pay to use someone else's property.`}
        </div>

        <div className="tx-details">
          <p>Space Number: <strong>{squareIndex}</strong></p>
          <p>{isBuy ? 'Cost' : 'Rent'}: <strong>{amount} Coins</strong></p>
        </div>

        <div className="math-box">
          <h3>Let's do the math!</h3>
          <div className="math-equation">
            <span>{currentBalance}</span>
            <span className="operator">-</span>
            <span>{amount}</span>
            <span className="operator">=</span>
            <span className="result">{newBalance} Coins Left!</span>
          </div>
        </div>

        <div className="modal-actions">
          {isBuy ? (
            <>
              <button className="btn btn-primary" onClick={() => handleTransaction(pendingAction, true)}>
                Buy It!
              </button>
              <button className="btn btn-secondary" onClick={() => handleTransaction(pendingAction, false)}>
                Pass
              </button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={() => handleTransaction(pendingAction, true)}>
              Pay {amount} Coins
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EduTransactionModal;
