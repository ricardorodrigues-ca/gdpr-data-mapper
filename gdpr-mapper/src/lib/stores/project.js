import { writable, derived } from 'svelte/store';

// Simple browser check for non-SvelteKit environments
const browser = typeof window !== 'undefined';

// Create initial state
const createInitialState = () => ({
  name: 'Untitled Project',
  description: '',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  version: '1.0.0'
});

// History store for undo/redo functionality
const createHistoryStore = (initialStore) => {
  const store = writable({
    past: [],
    present: initialStore,
    future: []
  });
  const { subscribe, set, update } = store;

  return {
    subscribe,
    set,
    update,
    undo: () => update(state => {
      if (state.past.length === 0) return state;
      
      const previous = state.past[state.past.length - 1];
      const newPast = state.past.slice(0, -1);
      
      return {
        past: newPast,
        present: previous,
        future: [state.present, ...state.future]
      };
    }),
    redo: () => update(state => {
      if (state.future.length === 0) return state;
      
      const next = state.future[0];
      const newFuture = state.future.slice(1);
      
      return {
        past: [...state.past, state.present],
        present: next,
        future: newFuture
      };
    }),
    checkpoint: (newState) => update(state => ({
      past: [...state.past, state.present],
      present: newState,
      future: []
    })),
    canUndo: derived(store, $state => $state.past.length > 0),
    canRedo: derived(store, $state => $state.future.length > 0)
  };
};

// Project store with history
const projectHistory = createHistoryStore(createInitialState());
export const project = {
  subscribe: projectHistory.subscribe,
  set: (newState) => {
    projectHistory.checkpoint(newState);
  },
  update: (updater) => {
    projectHistory.update(state => {
      const newState = updater(state.present);
      return {
        past: [...state.past, state.present],
        present: newState,
        future: []
      };
    });
  },
  undo: projectHistory.undo,
  redo: projectHistory.redo,
  canUndo: projectHistory.canUndo,
  canRedo: projectHistory.canRedo,
  create: (name) => {
    projectHistory.set({
      past: [],
      present: {
        ...createInitialState(),
        name: name || 'Untitled Project'
      },
      future: []
    });
  },
  save: async () => {
    // This is a placeholder - actual saving is handled by localStorage subscription
    return Promise.resolve();
  }
};

// Selection store
function createSelectionStore() {
 const { subscribe, set, update } = writable({
   nodes: [],
   edges: []
 });

 return {
   subscribe,
   set,
   update,
   clear: () => set({ nodes: [], edges: [] }),
   setNodes: (ids) => set({ nodes: Array.isArray(ids) ? ids : [ids], edges: [] }),
   setEdges: (ids) => set({ nodes: [], edges: Array.isArray(ids) ? ids : [ids] })
 };
}
export const selection = createSelectionStore();

selection.clear = () => {
  selection.set({ nodes: [], edges: [] });
};

// Canvas store
function createCanvasStore() {
 const { subscribe, set, update } = writable({
   nodes: [],
   edges: [],
   scale: 1,
   position: { x: 0, y: 0 }
 });

 return {
   subscribe,
   set,
   update,
   reset: () => set({ nodes: [], edges: [], scale: 1, position: { x: 0, y: 0 } }),
   addNode: (node) => update(current => ({
     ...current,
     nodes: [...current.nodes, node]
   })),
   addEdge: (edge) => update(current => ({
     ...current,
     edges: [...current.edges, edge]
   })),
   updateNode: (nodeId, updates) => update(current => ({
     ...current,
     nodes: current.nodes.map(node =>
       node.id === nodeId ? { ...node, data: { ...node.data, ...updates } } : node
     )
   })),
   setNodePosition: (nodeId, position) => update(current => ({
     ...current,
     nodes: current.nodes.map(node =>
       node.id === nodeId ? { ...node, position: { x: position.x, y: position.y } } : node
     )
   })),
   removeEdge: (edgeId) => update(current => ({
     ...current,
     edges: current.edges.filter(edge => edge.id !== edgeId)
   })),
   removeNode: (nodeId) => update(current => {
     const remainingNodes = current.nodes.filter(node => node.id !== nodeId);
     const remainingEdges = current.edges.filter(edge =>
       (edge.sourceNodeId || edge.source) !== nodeId &&
       (edge.targetNodeId || edge.target) !== nodeId
     );
     return {
       ...current,
       nodes: remainingNodes,
       edges: remainingEdges
     };
   }),
   selectNodes: (nodeIds) => {
     selection.setNodes(nodeIds);
   },
   selectEdge: (edgeId) => {
     selection.setEdges([edgeId]);
   }
 };
}

export const canvas = createCanvasStore();

// Initialize stores from localStorage if in browser
if (browser) {
  const storedProject = localStorage.getItem('gdpr-project');
  if (storedProject) {
    try {
      const parsed = JSON.parse(storedProject);
      project.set(parsed);
    } catch (e) {
      console.warn('Failed to parse stored project data', e);
    }
  }

  // Subscribe to project changes and save to localStorage
  project.subscribe((value) => {
    try {
      const projectData = value.present || value;
      localStorage.setItem('gdpr-project', JSON.stringify(projectData));
    } catch (e) {
      console.warn('Failed to save project to localStorage', e);
    }
  });
}
