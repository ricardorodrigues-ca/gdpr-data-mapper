/**
 * Auto-save Utility
 * 
 * Automatically saves the current project at regular intervals.
 */

import { project } from '../stores/project';

let autoSaveInterval = null;

/**
 * Start auto-saving the project at the specified interval
 * @param {number} minutes - The interval in minutes
 */
export function startAutoSave(minutes = 5) {
  // Clear any existing interval
  if (autoSaveInterval) {
    clearInterval(autoSaveInterval);
  }
  
  // Convert minutes to milliseconds
  const intervalMs = minutes * 60 * 1000;
  
  // Start the auto-save interval
  autoSaveInterval = setInterval(async () => {
    try {
      await project.save();
      console.log('Project auto-saved successfully');
    } catch (error) {
      console.error('Failed to auto-save project:', error);
    }
  }, intervalMs);
  
  console.log(`Auto-save started every ${minutes} minutes`);
}

/**
 * Stop auto-saving
 */
export function stopAutoSave() {
  if (autoSaveInterval) {
    clearInterval(autoSaveInterval);
    autoSaveInterval = null;
    console.log('Auto-save stopped');
  }
}