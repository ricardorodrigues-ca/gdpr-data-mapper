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

<div class="flex flex-col h-full w-full">
  <!-- Toolbar -->
  <div class="shrink-0">
    <Toolbar />
  </div>
  
  <!-- Main Content Area -->
  <div class="flex flex-1 overflow-hidden">
    <!-- Palette Panel -->
    <div class="h-full border-r border-gray-200 bg-gray-50" style="width: {paletteWidth}px">
      <Palette />
    </div>
    
    <!-- Canvas Area -->
    <div class="flex-1 h-full relative">
      <Canvas />
    </div>
    
    <!-- Properties Panel -->
    <div class="h-full border-l border-gray-200 bg-gray-50" style="width: {propertiesWidth}px">
      <PropertiesPanel />
    </div>
  </div>
</div>

<style>
  :global(body) {
    margin: 0;
    padding: 0;
    overflow: hidden;
  }
  
  :global(#app) {
    height: 100vh;
    width: 100vw;
    overflow: hidden;
  }
</style>