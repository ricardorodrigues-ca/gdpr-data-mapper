import { writable } from 'svelte/store';
import { v4 as uuidv4 } from 'uuid';
import { saveProject, loadProject, listProjects } from '../utils/storage';

/**
 * Project store - manages the overall project state
 */
function createProjectStore() {
  const { subscribe, set, update } = writable({
    id: null,
    name: 'Untitled Project',
    createdAt: new Date().toISOString(),
    lastModified: new Date().toISOString(),
    version: '1.0.0'
  });

  return {
    subscribe,
    
    /**
     * Create a new project
     * @param {string} name - The name of the new project
     */
    create: (name = 'Untitled Project') => {
      const newProject = {
        id: uuidv4(),
        name,
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        version: '1.0.0',
        canvas: {
          nodes: [],
          edges: [],
          viewport: { x: 0, y: 0, zoom: 1 }
        }
      };
      
      set(newProject);
      return newProject.id;
    },
    
    /**
     * Load a project from storage
     * @param {string} projectId - The ID of the project to load
     */
    load: async (projectId) => {
      const project = await loadProject(projectId);
      if (project) {
        set(project);
        return true;
      }
      return false;
    },
    
    /**
     * Save the current project to storage
     */
    save: async () => {
      let projectId;
      update(project => {
        projectId = project.id;
        return { ...project, lastModified: new Date().toISOString() };
      });
      
      const currentProject = await new Promise(resolve => {
        subscribe(project => resolve(project))();
      });
      
      await saveProject(currentProject);
      return projectId;
    },
    
    /**
     * Update project metadata
     * @param {Object} metadata - The metadata to update
     */
    updateMetadata: (metadata) => {
      update(project => ({
        ...project,
        ...metadata,
        lastModified: new Date().toISOString()
      }));
    }
  };
}

/**
 * Canvas store - manages the canvas state (nodes, edges, viewport)
 */
function createCanvasStore() {
  const { subscribe, set, update } = writable({
    nodes: [],
    edges: [],
    viewport: { x: 0, y: 0, zoom: 1 }
  });

  return {
    subscribe,
    
    /**
     * Add a node to the canvas
     * @param {Object} node - The node to add
     */
    addNode: (node) => {
      update(canvas => ({
        ...canvas,
        nodes: [...canvas.nodes, node]
      }));
    },
    
    /**
     * Remove a node from the canvas
     * @param {string} nodeId - The ID of the node to remove
     */
    removeNode: (nodeId) => {
      update(canvas => ({
        ...canvas,
        nodes: canvas.nodes.filter(node => node.id !== nodeId)
      }));
    },
    
    /**
     * Update a node's properties
     * @param {string} nodeId - The ID of the node to update
     * @param {Object} properties - The properties to update
     */
    updateNode: (nodeId, properties) => {
      update(canvas => ({
        ...canvas,
        nodes: canvas.nodes.map(node => 
          node.id === nodeId ? { ...node, ...properties } : node
        )
      }));
    },
    
    /**
     * Add an edge to the canvas
     * @param {Object} edge - The edge to add
     */
    addEdge: (edge) => {
      update(canvas => ({
        ...canvas,
        edges: [...canvas.edges, edge]
      }));
    },
    
    /**
     * Remove an edge from the canvas
     * @param {string} edgeId - The ID of the edge to remove
     */
    removeEdge: (edgeId) => {
      update(canvas => ({
        ...canvas,
        edges: canvas.edges.filter(edge => edge.id !== edgeId)
      }));
    },
    
    /**
     * Update the viewport
     * @param {Object} viewport - The new viewport state
     */
    updateViewport: (viewport) => {
      update(canvas => ({
        ...canvas,
        viewport
      }));
    },
    
    /**
     * Reset the canvas to initial state
     */
    reset: () => {
      set({
        nodes: [],
        edges: [],
        viewport: { x: 0, y: 0, zoom: 1 }
      });
    }
  };
}

/**
 * Selection store - manages the currently selected elements
 */
function createSelectionStore() {
  const { subscribe, set, update } = writable({
    nodes: [],
    edges: []
  });

  return {
    subscribe,
    
    /**
     * Select a node
     * @param {string} nodeId - The ID of the node to select
     */
    selectNode: (nodeId) => {
      update(selection => ({
        ...selection,
        nodes: [...selection.nodes, nodeId]
      }));
    },
    
    /**
     * Deselect a node
     * @param {string} nodeId - The ID of the node to deselect
     */
    deselectNode: (nodeId) => {
      update(selection => ({
        ...selection,
        nodes: selection.nodes.filter(id => id !== nodeId)
      }));
    },
    
    /**
     * Select an edge
     * @param {string} edgeId - The ID of the edge to select
     */
    selectEdge: (edgeId) => {
      update(selection => ({
        ...selection,
        edges: [...selection.edges, edgeId]
      }));
    },
    
    /**
     * Deselect an edge
     * @param {string} edgeId - The ID of the edge to deselect
     */
    deselectEdge: (edgeId) => {
      update(selection => ({
        ...selection,
        edges: selection.edges.filter(id => id !== edgeId)
      }));
    },
    
    /**
     * Clear all selections
     */
    clear: () => {
      set({
        nodes: [],
        edges: []
      });
    },
    
    /**
     * Select multiple nodes
     * @param {Array<string>} nodeIds - The IDs of the nodes to select
     */
    selectNodes: (nodeIds) => {
      set(selection => ({
        ...selection,
        nodes: nodeIds
      }));
    }
  };
}

// Export the stores
export const project = createProjectStore();
export const canvas = createCanvasStore();
export const selection = createSelectionStore();