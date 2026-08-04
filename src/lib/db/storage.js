import { INITIAL_STATE } from './types';

const DB_KEY = 'jewish-lessons-db';

export function readStorage() {
  try {
    const stored = localStorage.getItem(DB_KEY);
    if (!stored) {
      // Initialize with default state
      writeStorage(INITIAL_STATE);
      return INITIAL_STATE;
    }
    
    const data = JSON.parse(stored);
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid storage data');
    }
    
    return data;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return INITIAL_STATE;
  }
}

export function writeStorage(data) {
  try {
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid data to store');
    }
    
    localStorage.setItem(DB_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent('db-updated'));
    return true;
  } catch (error) {
    console.error('Error writing to localStorage:', error);
    throw new Error('Failed to save data');
  }
}