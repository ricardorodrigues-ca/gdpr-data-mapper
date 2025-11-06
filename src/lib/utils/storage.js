import { openDB } from 'idb';

const DB_NAME = 'GDPRMapper';
const STORE_NAME = 'projects';
const DB_VERSION = 1;

/**
 * Initialize the IndexedDB database
 * @returns {Promise<IDBPDatabase>} The database instance
 */
async function initDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('name', 'name', { unique: false });
        store.createIndex('lastModified', 'lastModified', { unique: false });
      }
    }
  });
}

/**
 * Save a project to IndexedDB
 * @param {Object} project - The project data to save
 * @returns {Promise<string>} The project ID
 */
export async function saveProject(project) {
  const db = await initDB();
  const projectData = {
    ...project,
    lastModified: new Date().toISOString()
  };
  
  const tx = db.transaction(STORE_NAME, 'readwrite');
  await tx.store.put(projectData);
  await tx.done;
  
  return projectData.id;
}

/**
 * Load a project from IndexedDB
 * @param {string} projectId - The ID of the project to load
 * @returns {Promise<Object|null>} The project data or null if not found
 */
export async function loadProject(projectId) {
  const db = await initDB();
  return await db.get(STORE_NAME, projectId);
}

/**
 * List all projects in IndexedDB
 * @returns {Promise<Array>} Array of project metadata
 */
export async function listProjects() {
  const db = await initDB();
  return await db.getAll(STORE_NAME);
}

/**
 * Delete a project from IndexedDB
 * @param {string} projectId - The ID of the project to delete
 * @returns {Promise<void>}
 */
export async function deleteProject(projectId) {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  await tx.store.delete(projectId);
  await tx.done;
}

/**
 * Update a project's last modified timestamp
 * @param {string} projectId - The ID of the project to update
 * @returns {Promise<void>}
 */
export async function touchProject(projectId) {
  const project = await loadProject(projectId);
  if (project) {
    await saveProject(project);
  }
}