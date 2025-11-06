<script>
  // Palette component for GDPR elements
  import { onMount } from 'svelte';
  import { GDPR_ELEMENT_CATEGORIES } from '../../constants/gdpr-elements.js';
  
  // GDPR element categories
  let categories = GDPR_ELEMENT_CATEGORIES;
  
  let draggedElement = null;
  
  function handleDragStart(event, element) {
    draggedElement = element;
    event.dataTransfer.effectAllowed = 'copy';
    event.dataTransfer.setData('text/plain', JSON.stringify(element));
  }
</script>

<div class="palette-container">
  <div class="palette-header">
    <h2 class="palette-title">
      <span class="gradient-text">GDPR Elements</span>
    </h2>
    <p class="palette-subtitle">Drag elements to canvas</p>
  </div>
  
  <div class="palette-content">
    {#each categories as category, categoryIndex}
      <div class="category-section" style="animation-delay: {categoryIndex * 0.05}s">
        <div class="category-header">
          <div class="category-icon">
            {#if category.name === 'Data Subjects'}
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
              </svg>
            {:else if category.name === 'Personal Data'}
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
            {:else if category.name === 'Data Categories'}
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
              </svg>
            {:else if category.name === 'Data Controllers'}
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
              </svg>
            {:else if category.name === 'Data Processors'}
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path>
              </svg>
            {:else}
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path>
              </svg>
            {/if}
          </div>
          <span class="category-name">{category.name}</span>
          <span class="category-count">{category.elements.length}</span>
        </div>
        
        <div class="elements-grid">
          {#each category.elements as element, elementIndex}
            <div
              class="element-card"
              draggable="true"
              role="button"
              tabindex="0"
              aria-label="Drag to add {element.name} to canvas"
              on:dragstart={(e) => handleDragStart(e, element)}
              style="animation-delay: {(categoryIndex * 0.05) + (elementIndex * 0.02)}s"
            >
              <div class="element-icon">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h10M7 12h10m-7 5h4"></path>
                </svg>
              </div>
              <span class="element-name">{element.name}</span>
              <div class="element-drag-indicator">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M10 6a2 2 0 11-4 0 2 2 0 014 0zM10 12a2 2 0 11-4 0 2 2 0 014 0zM10 18a2 2 0 11-4 0 2 2 0 014 0zM18 6a2 2 0 11-4 0 2 2 0 014 0zM18 12a2 2 0 11-4 0 2 2 0 014 0zM18 18a2 2 0 11-4 0 2 2 0 014 0z"></path>
                </svg>
              </div>
            </div>
          {/each}
        </div>
      </div>
    {/each}
  </div>
</div>

<style>
  .palette-container {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: linear-gradient(180deg, #ffffff 0%, #f7f9fc 100%);
  }

  .palette-header {
    padding: 1.25rem;
    border-bottom: 1px solid rgba(226, 232, 240, 0.5);
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.9) 100%);
    backdrop-filter: blur(10px);
  }

  .palette-title {
    font-size: 1.125rem;
    font-weight: 700;
    margin: 0;
  }

  .gradient-text {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .palette-subtitle {
    font-size: 0.75rem;
    color: #718096;
    margin-top: 0.25rem;
  }

  .palette-content {
    flex: 1;
    overflow-y: auto;
    padding: 0.75rem;
  }

  .category-section {
    margin-bottom: 1.5rem;
    animation: fadeIn 0.5s ease-out forwards;
    opacity: 0;
  }

  .category-header {
    display: flex;
    align-items: center;
    padding: 0.625rem 0.875rem;
    background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%);
    border-radius: 0.625rem;
    margin-bottom: 0.625rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  }

  .category-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border-radius: 0.5rem;
    margin-right: 0.625rem;
  }

  .category-name {
    flex: 1;
    font-weight: 600;
    font-size: 0.875rem;
    color: #2d3748;
  }

  .category-count {
    font-size: 0.75rem;
    padding: 0.125rem 0.5rem;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border-radius: 9999px;
    font-weight: 600;
  }

  .elements-grid {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  .element-card {
    display: flex;
    align-items: center;
    padding: 0.75rem;
    background: white;
    border: 1px solid rgba(226, 232, 240, 0.8);
    border-radius: 0.625rem;
    cursor: move;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
    animation: slideIn 0.3s ease-out forwards;
    opacity: 0;
    transform: translateX(-10px);
  }

  .element-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, rgba(102, 126, 234, 0) 0%, rgba(102, 126, 234, 0.05) 100%);
    opacity: 0;
    transition: opacity 0.2s ease;
  }

  .element-card:hover {
    transform: translateX(4px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    border-color: rgba(102, 126, 234, 0.3);
  }

  .element-card:hover::before {
    opacity: 1;
  }

  .element-card:hover .element-drag-indicator {
    opacity: 1;
  }

  .element-card:active {
    transform: scale(0.98);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .element-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    background: linear-gradient(135deg, #edf2f7 0%, #e2e8f0 100%);
    border-radius: 0.5rem;
    margin-right: 0.75rem;
    color: #4a5568;
  }

  .element-name {
    flex: 1;
    font-size: 0.875rem;
    color: #2d3748;
    font-weight: 500;
    position: relative;
    z-index: 1;
  }

  .element-drag-indicator {
    color: #cbd5e0;
    opacity: 0;
    transition: opacity 0.2s ease;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(-10px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  /* Custom scrollbar for palette */
  .palette-content::-webkit-scrollbar {
    width: 6px;
  }

  .palette-content::-webkit-scrollbar-track {
    background: transparent;
  }

  .palette-content::-webkit-scrollbar-thumb {
    background: linear-gradient(135deg, #cbd5e0 0%, #a0aec0 100%);
    border-radius: 3px;
  }

  .palette-content::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(135deg, #a0aec0 0%, #718096 100%);
  }
</style>