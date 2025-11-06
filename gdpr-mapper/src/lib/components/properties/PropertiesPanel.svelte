<script>
  import { onMount } from 'svelte';
  import { selection, canvas } from '../../stores/project.js';
  import { GDPR_ELEMENT_CATEGORIES } from '../../constants/gdpr-elements.js';
  
  // Properties state
  let selectedElement = null;
  let selectedElementProperties = [];
  let selectedNodeId = null;
  let connectedElements = [];
  
  // Subscribe to selection store
  const unsubscribeSelection = selection.subscribe(currentSelection => {
    // For now, just take the first selected node
    const nodeId = currentSelection.nodes[0];
    if (nodeId !== selectedNodeId) {
      selectedNodeId = nodeId;
      if (nodeId) {
        // Find the node in the canvas store
        canvas.subscribe(currentCanvas => {
          const node = currentCanvas.nodes.find(n => n.id === nodeId);
          if (node) {
            selectedElement = node;
            selectedElementProperties = getElementProperties(node.data);
            // Get connected elements
            connectedElements = getConnectedElements(nodeId, currentCanvas.edges, currentCanvas.nodes);
          } else {
            selectedElement = null;
            selectedElementProperties = [];
            connectedElements = [];
          }
        })();
      } else {
        selectedElement = null;
        selectedElementProperties = [];
        connectedElements = [];
      }
    }
  });
  
  onMount(() => {
    return () => {
      // Clean up subscriptions
      unsubscribeSelection();
    };
  });
  
  function getElementProperties(elementData) {
    if (!elementData) return [];
    
    // Find the element definition in our constants
    for (const category of GDPR_ELEMENT_CATEGORIES) {
      const element = category.elements.find(e => e.type === elementData.type);
      if (element) {
        // Return the properties with values from the element data
        return element.properties.map(prop => ({
          ...prop,
          value: elementData[prop.id] || prop.value || ''
        }));
      }
    }
    
    // Fallback to default properties
    return [
      { id: 'label', name: 'label', label: 'Label', type: 'text', value: elementData.name || '' },
      { id: 'notes', name: 'notes', label: 'Notes', type: 'textarea', value: '' }
    ];
  }
  
  function getConnectedElements(nodeId, edges, nodes) {
    // Find all edges connected to this node
    const connectedEdges = edges.filter(edge => 
      edge.source === nodeId || edge.target === nodeId
    );
    
    // Get the connected nodes
    return connectedEdges.map(edge => {
      const isSource = edge.source === nodeId;
      const connectedNodeId = isSource ? edge.target : edge.source;
      const connectedNode = nodes.find(n => n.id === connectedNodeId);
      
      return {
        id: edge.id,
        nodeId: connectedNodeId,
        node: connectedNode,
        name: connectedNode?.data?.name || 'Unnamed Element',
        type: connectedNode?.data?.type || 'Unknown',
        direction: isSource ? 'to' : 'from',
        edgeId: edge.id
      };
    });
  }
  
  function validateProperty(property, value) {
    // Check if property is required
    if (property.required && (!value || value.trim() === '')) {
      return `${property.label} is required`;
    }
    
    // Check length constraints
    if (property.maxLength && value.length > property.maxLength) {
      return `${property.label} must be less than ${property.maxLength} characters`;
    }
    
    if (property.minLength && value.length < property.minLength) {
      return `${property.label} must be at least ${property.minLength} characters`;
    }
    
    // Check pattern validation
    if (property.pattern && value) {
      const regex = new RegExp(property.pattern);
      if (!regex.test(value)) {
        return property.patternMessage || `${property.label} format is invalid`;
      }
    }
    
    return null; // No validation errors
  }
  
  function handlePropertyChange(propertyId, value) {
    // Handle property changes by updating the node in the canvas store
    if (selectedNodeId) {
      // Find the property definition
      const property = selectedElementProperties.find(prop => prop.id === propertyId);
      
      // Validate the input
      if (property) {
        const error = validateProperty(property, value);
        if (error) {
          // Show validation error (in a real app, you might show this in the UI)
          console.warn(error);
          // You could also prevent the update if strict validation is needed
        }
      }
      
      const updatedProperties = {};
      updatedProperties[propertyId] = value;
      
      // Update the node in the canvas store
      canvas.updateNode(selectedNodeId, updatedProperties);
      
      // Update local state
      selectedElementProperties = selectedElementProperties.map(prop => 
        prop.id === propertyId ? { ...prop, value } : prop
      );
    }
  }
  
  function handleRemoveConnection(edgeId) {
    // Remove the connection from the canvas store
    canvas.removeEdge(edgeId);
  }
</script>

<div class="properties-container">
  <div class="properties-header">
    <div class="properties-title-wrapper">
      {#if selectedElement}
        <div class="element-badge">
          <div class="element-badge-icon">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          <span class="element-badge-text">{selectedElement.data.type}</span>
        </div>
      {/if}
      <h2 class="properties-title">
        {#if selectedElement}
          <span class="gradient-text">{selectedElement.data.name}</span>
        {:else}
          <span class="gradient-text">Properties</span>
        {/if}
      </h2>
    </div>
  </div>
  
  <div class="properties-content">
    {#if selectedElement}
      <div class="properties-form">
        {#each selectedElementProperties as prop, index}
          <div class="form-group" style="animation-delay: {index * 0.05}s">
            <label for="prop-{prop.id}" class="form-label">
              {prop.label}
              {#if prop.required}
                <span class="required-indicator">*</span>
              {/if}
            </label>
            {#if prop.type === 'textarea'}
              <textarea
                id="prop-{prop.id}"
                class="form-textarea"
                rows="3"
                placeholder="Enter {prop.label.toLowerCase()}..."
                value={prop.value}
                on:input={(e) => {
                  const target = e.target;
                  if (target instanceof HTMLTextAreaElement) {
                    handlePropertyChange(prop.id, target.value);
                  }
                }}
              ></textarea>
            {:else if prop.type === 'select' && prop.options}
              <div class="select-wrapper">
                <select
                  id="prop-{prop.id}"
                  class="form-select"
                  value={prop.value}
                  on:change={(e) => {
                    const target = e.target;
                    if (target instanceof HTMLSelectElement) {
                      handlePropertyChange(prop.id, target.value);
                    }
                  }}
                >
                  <option value="">Select {prop.label.toLowerCase()}...</option>
                  {#each prop.options as option}
                    <option value={option}>{option}</option>
                  {/each}
                </select>
                <div class="select-arrow">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </div>
              </div>
            {:else}
              <input
                id="prop-{prop.id}"
                type="text"
                class="form-input"
                placeholder="Enter {prop.label.toLowerCase()}..."
                value={prop.value}
                on:input={(e) => {
                  const target = e.target;
                  if (target instanceof HTMLInputElement) {
                    handlePropertyChange(prop.id, target.value);
                  }
                }}
              />
            {/if}
          </div>
        {/each}
        
        <!-- Connection information -->
        {#if connectedElements.length > 0}
          <div class="connections-section">
            <div class="connections-header">
              <h3 class="connections-title">
                <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path>
                </svg>
                Connections
              </h3>
              <span class="connections-count">{connectedElements.length}</span>
            </div>
            <ul class="connections-list">
              {#each connectedElements as connection, index}
                <li class="connection-item" style="animation-delay: {index * 0.05}s">
                  <div class="connection-info">
                    <div class="connection-direction">
                      {#if connection.direction === 'to'}
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                        </svg>
                      {:else}
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16l-4-4m0 0l4-4m-4 4h18"></path>
                        </svg>
                      {/if}
                    </div>
                    <div class="connection-details">
                      <span class="connection-name">{connection.name}</span>
                      <span class="connection-type">{connection.type}</span>
                    </div>
                  </div>
                  <button
                    class="connection-remove"
                    on:click={() => handleRemoveConnection(connection.edgeId)}
                    title="Remove connection"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                  </button>
                </li>
              {/each}
            </ul>
          </div>
        {/if}
      </div>
    {:else}
      <div class="empty-state">
        <div class="empty-icon">
          <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
          </svg>
        </div>
        <p class="empty-text">Select an element to view and edit its properties</p>
      </div>
    {/if}
  </div>
</div>

<style>
  .properties-container {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: linear-gradient(180deg, #ffffff 0%, #f7f9fc 100%);
  }

  .properties-header {
    padding: 1.25rem;
    border-bottom: 1px solid rgba(226, 232, 240, 0.5);
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.9) 100%);
    backdrop-filter: blur(10px);
  }

  .properties-title-wrapper {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .element-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.25rem 0.625rem;
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
    border-radius: 9999px;
    width: fit-content;
  }

  .element-badge-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border-radius: 50%;
  }

  .element-badge-text {
    font-size: 0.75rem;
    font-weight: 600;
    color: #4a5568;
    text-transform: uppercase;
    letter-spacing: 0.025em;
  }

  .properties-title {
    font-size: 1.25rem;
    font-weight: 700;
    margin: 0;
  }

  .gradient-text {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .properties-content {
    flex: 1;
    overflow-y: auto;
    padding: 1.25rem;
  }

  .properties-form {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .form-group {
    animation: fadeIn 0.5s ease-out forwards;
    opacity: 0;
  }

  .form-label {
    display: block;
    font-size: 0.875rem;
    font-weight: 600;
    color: #4a5568;
    margin-bottom: 0.5rem;
  }

  .required-indicator {
    color: #f56565;
    margin-left: 0.25rem;
  }

  .form-input,
  .form-textarea,
  .form-select {
    width: 100%;
    padding: 0.625rem 0.875rem;
    background: white;
    border: 2px solid rgba(226, 232, 240, 0.8);
    border-radius: 0.625rem;
    font-size: 0.875rem;
    color: #2d3748;
    transition: all 0.2s ease;
  }

  .form-input:focus,
  .form-textarea:focus,
  .form-select:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  .form-input::placeholder,
  .form-textarea::placeholder {
    color: #a0aec0;
  }

  .form-textarea {
    resize: vertical;
    min-height: 80px;
  }

  .select-wrapper {
    position: relative;
  }

  .form-select {
    appearance: none;
    padding-right: 2.5rem;
  }

  .select-arrow {
    position: absolute;
    right: 0.875rem;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
    color: #718096;
  }

  .connections-section {
    padding-top: 1.25rem;
    border-top: 1px solid rgba(226, 232, 240, 0.5);
  }

  .connections-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.875rem;
  }

  .connections-title {
    display: flex;
    align-items: center;
    font-size: 0.9375rem;
    font-weight: 600;
    color: #2d3748;
    margin: 0;
  }

  .connections-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    height: 24px;
    padding: 0 0.5rem;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    font-size: 0.75rem;
    font-weight: 600;
    border-radius: 9999px;
  }

  .connections-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .connection-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.75rem;
    background: white;
    border: 1px solid rgba(226, 232, 240, 0.8);
    border-radius: 0.625rem;
    transition: all 0.2s ease;
    animation: slideIn 0.3s ease-out forwards;
    opacity: 0;
  }

  .connection-item:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    border-color: rgba(102, 126, 234, 0.3);
  }

  .connection-info {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .connection-direction {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    background: linear-gradient(135deg, #edf2f7 0%, #e2e8f0 100%);
    border-radius: 0.5rem;
    color: #4a5568;
  }

  .connection-details {
    display: flex;
    flex-direction: column;
  }

  .connection-name {
    font-size: 0.875rem;
    font-weight: 600;
    color: #2d3748;
  }

  .connection-type {
    font-size: 0.75rem;
    color: #718096;
  }

  .connection-remove {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    background: linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%);
    border: 1px solid rgba(252, 129, 129, 0.3);
    border-radius: 0.5rem;
    color: #f56565;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .connection-remove:hover {
    background: linear-gradient(135deg, #f56565 0%, #e53e3e 100%);
    color: white;
    transform: scale(1.1);
  }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 3rem 1rem;
    text-align: center;
  }

  .empty-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 80px;
    height: 80px;
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
    border-radius: 50%;
    margin-bottom: 1rem;
    color: #667eea;
  }

  .empty-text {
    font-size: 0.875rem;
    color: #718096;
    max-width: 200px;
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

  /* Custom scrollbar */
  .properties-content::-webkit-scrollbar {
    width: 6px;
  }

  .properties-content::-webkit-scrollbar-track {
    background: transparent;
  }

  .properties-content::-webkit-scrollbar-thumb {
    background: linear-gradient(135deg, #cbd5e0 0%, #a0aec0 100%);
    border-radius: 3px;
  }

  .properties-content::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(135deg, #a0aec0 0%, #718096 100%);
  }
</style>