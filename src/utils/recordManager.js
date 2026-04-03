const STORAGE_KEY = 'snakesLadders_records';

export const getRecords = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : {};
};

export const saveRecord = (playerName, stats) => {
  const records = getRecords();
  
  // Exclude bot from records
  if (playerName === 'Robot' || playerName === 'Bot') return records;

  const currentRecord = records[playerName] || { coins: 0, wins: 0 };
  
  // Important: `stats` contains the latest game's result.
  // We add 1 to wins, and if the final coins are greater than the historical best, we replace it.
  currentRecord.wins += (stats.win ? 1 : 0);
  
  if (stats.coins > currentRecord.coins) {
    currentRecord.coins = stats.coins;
  }
  
  records[playerName] = currentRecord;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  
  return records;
};

// Merges incoming WebRTC records from a peer into our own local storage
export const mergeRecords = (incomingRecords) => {
  const localRecords = getRecords();
  let updated = false;

  for (const [playerName, data] of Object.entries(incomingRecords)) {
    if (playerName === 'Robot' || playerName === 'Bot') continue;

    if (!localRecords[playerName]) {
      localRecords[playerName] = { ...data };
      updated = true;
    } else {
      // Choose the highest coins
      if (data.coins > localRecords[playerName].coins) {
        localRecords[playerName].coins = data.coins;
        updated = true;
      }
      
      // Choose the highest wins (assuming both players could play separately, keeping the maximum known wins is safest for P2P sync without a central DB)
      if (data.wins > localRecords[playerName].wins) {
        localRecords[playerName].wins = data.wins;
        updated = true;
      }
    }
  }

  if (updated) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(localRecords));
  }
  
  return localRecords;
};
