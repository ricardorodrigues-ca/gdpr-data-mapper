# Frontend Guidelines
## GDPR Data Mapping Tool
1. Component Structure
1.1 Directory Organization
Copysrc/
├── lib/
│   ├── components/
│   │   ├── canvas/
│   │   │   ├── Canvas.svelte
│   │   │   ├── Node.svelte
│   │   │   ├── Edge.svelte
│   │   │   └── Grid.svelte
│   │   ├── palette/
│   │   │   ├── Palette.svelte
│   │   │   ├── PaletteItem.svelte
│   │   │   └── PaletteCategory.svelte
│   │   ├── properties/
│   │   │   ├── PropertiesPanel.svelte
│   │   │   ├── PropertyField.svelte
│   │   │   └── PropertyValidator.svelte
│   │   ├── toolbar/
│   │   │   ├── Toolbar.svelte
│   │   │   ├── ToolbarButton.svelte
│   │   │   └── ExportMenu.svelte
│   │   └── common/
│   │       ├── Tooltip.svelte
│   │       ├── Modal.svelte
│   │       └── Button.svelte
│   ├── stores/
│   │   ├── project.js
│   │   ├── canvas.js
│   │   ├── selection.js
│   │   └── preferences.js
│   ├── utils/
│   │   ├── gdpr-validator.js
│   │   ├── export-pdf.js
│   │   ├── export-ascii.js
│   │   ├── export-mermaid.js
│   │   └── storage.js
│   ├── templates/
│   │   └── [template-files].json
│   └── constants/
│       ├── gdpr-elements.js
│       ├── tooltips.js
│       └── validation-rules.js
├── routes/
│   └── +page.svelte
└── app.html
2. Component Guidelines
2.1 Component Naming

PascalCase for component files: NodeEditor.svelte
Descriptive names indicating purpose
Prefix with area of functionality: CanvasNode.svelte

2.2 Component Composition
svelteCopy<!-- Good: Small, focused components -->
<CanvasNode {node} on:edit on:delete />

<!-- Avoid: Monolithic components -->
<Canvas {everything} />
2.3 Props and Events
svelteCopy<script>
  // Props with defaults and types
  export let node = null;
  export let selected = false;
  export let readonly = false;
  
  // Events with createEventDispatcher
  import { createEventDispatcher } from 'svelte';
  const dispatch = createEventDispatcher();
  
  function handleEdit() {
    dispatch('edit', { nodeId: node.id });
  }
</script>
3. Styling Guidelines
3.1 Tailwind Usage
svelteCopy<!-- Use Tailwind utilities -->
<div class="flex items-center justify-between p-4 bg-white rounded-lg shadow-md">
  
<!-- Combine with component classes for complex styles -->
<div class="node-container flex items-center">

<style>
  .node-container {
    /* Custom styles that can't be achieved with utilities */
    backdrop-filter: blur(10px);
  }
</style>
3.2 Design Tokens
cssCopy/* Use CSS variables for theming */
:root {
  --color-primary: #2563eb;
  --color-secondary: #64748b;
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-error: #ef4444;
  --radius-sm: 0.25rem;
  --radius-md: 0.375rem;
  --radius-lg: 0.5rem;
}
4. State Management
4.1 Store Organization
javascriptCopy// stores/project.js
import { writable, derived } from 'svelte/store';

// Main project store
export const project = writable({
  id: null,
  name: '',
  nodes: [],
  edges: [],
  metadata: {}
});

// Derived stores for computed values
export const nodeCount = derived(
  project,
  $project => $project.nodes.length
);
4.2 Store Usage
svelteCopy<script>
  import { project } from '$lib/stores/project.js';
  
  // Subscribe in component
  $: currentProject = $project;
  
  // Update store
  function addNode(node) {
    project.update(p => ({
      ...p,
      nodes: [...p.nodes, node]
    }));
  }
</script>
5. Event Handling
5.1 Drag and Drop
svelteCopy<script>
  let draggedItem = null;
  
  function handleDragStart(event, item) {
    draggedItem = item;
    event.dataTransfer.effectAllowed = 'copy';
    event.dataTransfer.setData('application/json', JSON.stringify(item));
  }
  
  function handleDrop(event) {
    event.preventDefault();
    const data = JSON.parse(event.dataTransfer.getData('application/json'));
    // Process dropped item
  }
</script>

<div
  draggable="true"
  on:dragstart={(e) => handleDragStart(e, item)}
  on:drop={handleDrop}
  on:dragover={(e) => e.preventDefault()}
>
6. Accessibility
6.1 Keyboard Navigation
svelteCopy<button
  on:click={handleAction}
  on:keydown={(e) => e.key === 'Enter' && handleAction()}
  tabindex="0"
  aria-label="Add new node"
  role="button"
>
6.2 ARIA Labels
svelteCopy<div 
  role="application"
  aria-label="GDPR Data Mapping Canvas"
>
  <div role="toolbar" aria-label="Mapping tools">
    <!-- Toolbar content -->
  </div>
</div>
7. Performance Optimization
7.1 Lazy Loading
svelteCopy<script>
  import { onMount } from 'svelte';
  
  let ExportModal;
  
  onMount(async () => {
    // Load heavy components only when needed
    const module = await import('$lib/components/ExportModal.svelte');
    ExportModal = module.default;
  });
</script>
7.2 Reactive Statements
svelteCopy<script>
  // Use reactive statements efficiently
  $: filteredNodes = $project.nodes.filter(n => n.type === selectedType);
  
  // Avoid unnecessary reactivity
  let staticValue = calculateOnce();
</script>
8. Error Handling
8.1 Try-Catch Blocks
svelteCopy<script>
  async function saveProject() {
    try {
      await storage.save($project);
      showNotification('Project saved successfully');
    } catch (error) {
      console.error('Save failed:', error);
      showError('Failed to save project');
    }
  }
</script>
9. TypeScript Integration (Optional)
9.1 Type Definitions
typescriptCopy// types/gdpr.ts
export interface GDPRNode {
  id: string;
  type: 'controller' | 'processor' | 'subject' | 'category';
  label: string;
  properties: Record<string, any>;
  position: { x: number; y: number };
}

export interface GDPREdge {
  id: string;
  source: string;
  target: string;
  type: 'transfer' | 'processing' | 'storage';
  label?: string;
}
10. Testing Approach
10.1 Component Tests
javascriptCopy// Canvas.test.js
import { render, fireEvent } from '@testing-library/svelte';
import Canvas from './Canvas.svelte';

test('adds node on drop', async () => {
  const { container } = render(Canvas);
  // Test drag and drop functionality
});
11. Code Quality Rules
11.1 Component Checklist

 Props are typed/documented
 Events are properly dispatched
 Cleanup in onDestroy if needed
 Accessibility attributes added
 Error boundaries implemented
 Loading states handled

11.2 Performance Checklist

 Large lists use keyed each blocks
 Heavy computations are memoized
 Images are optimized
 Unnecessary reactivity avoided
 Bundle size monitored

