<script>
  import { onMount } from 'svelte';
  import Toolbar from './toolbar/Toolbar.svelte';
  import Palette from './palette/Palette.svelte';
  import Canvas from './canvas/Canvas.svelte';
  import PropertiesPanel from './properties/PropertiesPanel.svelte';
  import { project } from '../stores/project';
  import { startAutoSave } from '../utils/autoSave';
  
  // Layout state
  export let paletteWidth = 250;
  export let propertiesWidth = 300;
  
  onMount(() => {
    // Create a new project when the app loads
    project.create('My GDPR Map');
    
    // Start auto-save
    startAutoSave(2);
  });
</script>

<div class="layout-container">
  <!-- Toolbar -->
  <div class="layout-toolbar">
    <Toolbar />
  </div>
  
  <!-- Main Content Area -->
  <div class="layout-content">
    <!-- Palette Panel -->
    <div class="layout-sidebar sidebar-left" style="width: {paletteWidth}px">
      <div class="resize-handle resize-handle-right"></div>
      <Palette />
    </div>
    
    <!-- Canvas Area -->
    <div class="layout-canvas">
      <Canvas />
    </div>
    
    <!-- Properties Panel -->
    <div class="layout-sidebar sidebar-right" style="width: {propertiesWidth}px">
      <div class="resize-handle resize-handle-left"></div>
      <PropertiesPanel />
    </div>
  </div>
</div>

<style>
  .layout-container {
    display: flex;
    flex-direction: column;
    height: 100vh;
    width: 100vw;
    background: linear-gradient(180deg, #f8faff 0%, #f0f4ff 100%);
    position: relative;
    overflow: hidden;
  }

  .layout-container::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-image:
      radial-gradient(circle at 20% 50%, rgba(102, 126, 234, 0.03) 0%, transparent 50%),
      radial-gradient(circle at 80% 80%, rgba(118, 75, 162, 0.03) 0%, transparent 50%),
      radial-gradient(circle at 40% 20%, rgba(240, 147, 251, 0.03) 0%, transparent 50%);
    pointer-events: none;
    z-index: 0;
  }

  .layout-toolbar {
    flex-shrink: 0;
    position: relative;
    z-index: 30;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  }

  .layout-content {
    display: flex;
    flex: 1;
    overflow: hidden;
    position: relative;
    z-index: 10;
  }

  .layout-sidebar {
    height: 100%;
    position: relative;
    display: flex;
    flex-direction: column;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.95) 100%);
    backdrop-filter: blur(10px);
    box-shadow: 0 0 20px rgba(0, 0, 0, 0.03);
  }

  .sidebar-left {
    border-right: 1px solid rgba(226, 232, 240, 0.5);
    animation: slideInLeft 0.3s ease-out;
  }

  .sidebar-right {
    border-left: 1px solid rgba(226, 232, 240, 0.5);
    animation: slideInRight 0.3s ease-out;
  }

  .layout-canvas {
    flex: 1;
    height: 100%;
    position: relative;
    background: transparent;
    animation: fadeIn 0.5s ease-out;
  }

  .resize-handle {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 4px;
    cursor: col-resize;
    background: transparent;
    transition: background 0.2s ease;
    z-index: 20;
  }

  .resize-handle:hover {
    background: linear-gradient(180deg, #667eea 0%, #764ba2 100%);
  }

  .resize-handle-right {
    right: -2px;
  }

  .resize-handle-left {
    left: -2px;
  }

  @keyframes slideInLeft {
    from {
      transform: translateX(-100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideInRight {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  /* Global enhancements */
  :global(body) {
    margin: 0;
    padding: 0;
    overflow: hidden;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  }
  
  :global(#app) {
    height: 100vh;
    width: 100vw;
    overflow: hidden;
  }

  /* Add smooth transitions globally */
  :global(*) {
    transition-property: background-color, border-color, color, fill, stroke;
    transition-duration: 200ms;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  }

  /* Enhance focus states globally */
  :global(*:focus-visible) {
    outline: 2px solid #667eea;
    outline-offset: 2px;
  }

  /* Loading animation overlay */
  .loading-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.9);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
    pointer-events: none;
    opacity: 0;
    animation: fadeOut 0.5s ease-out forwards;
  }

  @keyframes fadeOut {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }

  /* Responsive adjustments */
  @media (max-width: 1024px) {
    .layout-sidebar {
      min-width: 200px;
    }
  }

  @media (max-width: 768px) {
    .layout-content {
      flex-direction: column;
    }
    
    .layout-sidebar {
      width: 100% !important;
      max-height: 200px;
      border-right: none;
      border-left: none;
      border-bottom: 1px solid rgba(226, 232, 240, 0.5);
    }
    
    .resize-handle {
      display: none;
    }
  }
</style>