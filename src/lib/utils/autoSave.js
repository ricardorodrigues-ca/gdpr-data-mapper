import { project } from '../stores/project';

/**
 * Auto-save manager - automatically saves the project at regular intervals
 */

let autoSaveInterval = null;
let isSaving = false;

/**
 * Start auto-save functionality
 * @param {number} intervalMinutes - The interval in minutes (default: 2)
 */
export function startAutoSave(intervalMinutes = 2) {
  // Stop any existing auto-save
  stopAutoSave();
  
  // Convert minutes to milliseconds
  const intervalMs = intervalMinutes * 60 * 1000;
  
  // Start the auto-save interval
  autoSaveInterval = setInterval(async () => {
    if (!isSaving) {
      isSaving = true;
      try {
        await project.save();
        console.log('Project auto-saved successfully');
      } catch (error) {
        console.error('Auto-save failed:', error);
      } finally {
        isSaving = false;
      }
    }
  }, intervalMs);
  
  console.log(`Auto-save started (${intervalMinutes} minute interval)`);
}

/**
 * Stop auto-save functionality
 */
export function stopAutoSave() {
  if (autoSaveInterval) {
    clearInterval(autoSaveInterval);
    autoSaveInterval = null;
    console.log('Auto-save stopped');
  }
}

/**
 * Manually trigger a save operation
 */
export async function manualSave() {
  if (!isSaving) {
    isSaving = true;
    try {
      const projectId = await project.save();
      console.log('Project saved manually');
      return projectId;
    } catch (error) {
      console.error('Manual save failed:', error);
      throw error;
    } finally {
      isSaving = false;
    }
  }
}

// Clean up on unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    stopAutoSave();
  });
}