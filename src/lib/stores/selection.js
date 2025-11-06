import { writable } from 'svelte/store';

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

export const selection = createSelectionStore();