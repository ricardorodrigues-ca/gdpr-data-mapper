import { writable } from 'svelte/store';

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

export const canvas = createCanvasStore();