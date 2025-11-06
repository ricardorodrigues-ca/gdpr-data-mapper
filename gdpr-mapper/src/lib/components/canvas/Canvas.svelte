<script>
  import { onMount, onDestroy } from 'svelte';
  import { canvas, selection } from '../../stores/project.js';
  import { GDPR_ELEMENT_TYPES } from '../../constants/gdpr-elements.js';
  import { v4 as uuidv4 } from 'uuid';
  
  // Canvas state (using stores)
  let nodes = [];
  let edges = [];
  let selectedNode = null;
  
  // Performance optimization state
  let visibleNodes = [];
  let visibleEdges = [];
  let viewport = { x: 0, y: 0, width: 0, height: 0 };
  let zoomLevel = 1;
  
  // Connection state
  let connecting = false;
  let connectionStart = null;
  let connectPointer = { x: 0, y: 0 };
  
  function getNodeById(id) {
    return nodes.find((n) => n.id === id);
  }
  
  function getAnchorPosition(node, side) {
    if (!node) return { x: 0, y: 0 };
    const x = side === 'out' ? node.position.x + node.width : node.position.x;
    const y = node.position.y + node.height / 2;
    return { x, y };
  }
  
  function startConnectionFromNode(node) {
    connecting = true;
    connectionStart = { nodeId: node.id };
  }
  
  function cancelConnection() {
    connecting = false;
    connectionStart = null;
  }
  
  function canConnect(sourceId, targetId) {
    if (!sourceId || !targetId) return false;
    if (sourceId === targetId) return false; // no self-loops
  
    // one outgoing per source node
    if (edges.some((e) => (e.sourceNodeId || e.source) === sourceId)) return false;
    // one incoming per target node
    if (edges.some((e) => (e.targetNodeId || e.target) === targetId)) return false;
    // prevent duplicates
    if (edges.some((e) => (e.sourceNodeId || e.source) === sourceId && (e.targetNodeId || e.target) === targetId)) return false;
    return true;
  }
  
  function completeConnectionToNode(targetNode) {
    if (!connecting || !connectionStart) return;
    const sourceId = connectionStart.nodeId;
    const targetId = targetNode.id;
    if (!canConnect(sourceId, targetId)) {
      cancelConnection();
      return;
    }
    const newEdge = {
      id: `edge-${uuidv4()}`,
      // minimal persistence shape
      sourceNodeId: sourceId,
      targetNodeId: targetId,
      // keep Svelvet-compatible fields too
      source: sourceId,
      target: targetId,
      type: 'default'
    };
    canvas.addEdge(newEdge);
    cancelConnection();
  }
  
  // Canvas panning state
  let isPanning = false;
  let panStart = { x: 0, y: 0 };
  let canvasOffset = { x: 0, y: 0 };

  // Node dragging state
  let isDraggingNode = false;
  let draggingNodeId = null;
  let dragOffset = { x: 0, y: 0 };
  let containerRect = null;
  
  // Throttle function for performance
  function throttle(func, limit) {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    }
  }
  
  // Calculate visible elements based on viewport
  const calculateVisibleElements = throttle(() => {
    // For simplicity, we'll show all elements but in a real app you would filter
    // based on viewport boundaries
    visibleNodes = nodes;
    visibleEdges = edges;
  }, 100);
  
  // Subscribe to canvas store
  const unsubscribeCanvas = canvas.subscribe(currentCanvas => {
    nodes = currentCanvas.nodes;
    edges = currentCanvas.edges;
    calculateVisibleElements();
  });
  
  // Initialize canvas
  onMount(() => {
    console.log('[DEBUG] Canvas mounted with configuration:', {
      nodesDraggable: true,
      nodesConnectable: true,
      panOnDrag: false,
      customNodesRendered: true,
      note: 'Custom node drag implemented; Svelvet nodes draggable enabled'
    });
    
    // Set up viewport tracking
    const updateViewport = () => {
      const canvasElement = document.querySelector('.svelvet-container');
      if (canvasElement) {
        const rect = canvasElement.getBoundingClientRect();
        viewport = {
          x: rect.left,
          y: rect.top,
          width: rect.width,
          height: rect.height
        };
        calculateVisibleElements();
      }
    };
    
    // Update viewport on resize
    window.addEventListener('resize', updateViewport);
    updateViewport();
    
    return () => {
      // Clean up subscriptions
      unsubscribeCanvas();
      window.removeEventListener('resize', updateViewport);
    };
  });
  
  function handleDrop(event) {
    event.preventDefault();
    event.stopPropagation(); // Prevent Svelvet's internal handler from firing
    
    const elementData = event.dataTransfer.getData('text/plain');
    
    if (elementData) {
      try {
        const element = JSON.parse(elementData);
        const newNode = {
          id: `node-${Date.now()}`,
          position: { x: event.clientX - 200, y: event.clientY - 50 },
          data: { ...element },
          width: 150,
          height: 80,
          // Style based on element type
          backgroundColor: getElementColor(element.type),
          borderColor: getElementBorderColor(element.type)
        };
        
        // Add node to canvas store
        canvas.addNode(newNode);
      } catch (e) {
        console.error('Failed to parse dropped element', e);
      }
    }
  }
  
  function handleDragOver(event) {
    event.preventDefault();
  }

  function startNodeDrag(event, node) {
    if (event.button !== 0 || event.altKey) return;
    event.preventDefault();
    // select node
    handleNodeClick(node);

    const containerEl = document.querySelector('.svelvet-container');
    if (containerEl) {
      containerRect = containerEl.getBoundingClientRect();
    }

    const pointerX = event.clientX - (containerRect ? containerRect.left : 0);
    const pointerY = event.clientY - (containerRect ? containerRect.top : 0);

    // store offset from mouse to node top-left to keep cursor position stable
    dragOffset = {
      x: pointerX - canvasOffset.x - node.position.x,
      y: pointerY - canvasOffset.y - node.position.y
    };

    isDraggingNode = true;
    draggingNodeId = node.id;
  }
  
  // Canvas panning handlers
  function handleCanvasMouseDown(event) {
    // Hide any open context menu when clicking the canvas
    hideContextMenu();
    // Start panning with Alt/Option + left click OR right click
    if ((event.altKey && event.button === 0) || event.button === 2) {
      event.preventDefault();
      isPanning = true;
      panStart = {
        x: event.clientX - canvasOffset.x,
        y: event.clientY - canvasOffset.y
      };
    }
  }
  
  function handleCanvasMouseMove(event) {
    if (isDraggingNode && draggingNodeId) {
      event.preventDefault();
  
      if (!containerRect) {
        const containerEl = document.querySelector('.svelvet-container');
        if (containerEl) {
          containerRect = containerEl.getBoundingClientRect();
        }
      }
  
      const pointerX = event.clientX - (containerRect ? containerRect.left : 0);
      const pointerY = event.clientY - (containerRect ? containerRect.top : 0);
  
      const newX = pointerX - canvasOffset.x - dragOffset.x;
      const newY = pointerY - canvasOffset.y - dragOffset.y;
  
      canvas.setNodePosition(draggingNodeId, { x: newX, y: newY });
      return;
    }
  
    if (isPanning) {
      event.preventDefault();
      canvasOffset = {
        x: event.clientX - panStart.x,
        y: event.clientY - panStart.y
      };
    }
  
    if (connecting) {
      event.preventDefault();
  
      if (!containerRect) {
        const containerEl = document.querySelector('.svelvet-container');
        if (containerEl) {
          containerRect = containerEl.getBoundingClientRect();
        }
      }
  
      const pointerX = event.clientX - (containerRect ? containerRect.left : 0);
      const pointerY = event.clientY - (containerRect ? containerRect.top : 0);
  
      connectPointer = {
        x: pointerX - canvasOffset.x,
        y: pointerY - canvasOffset.y
      };
    }
  }
  
  function handleCanvasMouseUp(event) {
    if (isDraggingNode) {
      isDraggingNode = false;
      draggingNodeId = null;
    }
    if (isPanning) {
      isPanning = false;
    }
    if (connecting) {
      cancelConnection();
    }
  }
  
  function handleContextMenu(event) {
    // Prevent context menu on right click
    event.preventDefault();
  }
  
  function handleNodeClick(node) {
    selectedNode = node;
    // Update selection store
    canvas.selectNodes([node.id]);
  }
  
  // Handle edge creation events from Svelvet
  function handleEdgeCreate(event) {
    const { sourceAnchor, targetAnchor, sourceNode, targetNode } = event.detail;
    
    // Determine connection type based on element types
    const connectionType = getConnectionType(sourceNode.data.type, targetNode.data.type);
    
    // Create a new edge
    const newEdge = {
      id: `edge-${uuidv4()}`,
      // persistence-friendly fields
      sourceNodeId: sourceNode.id,
      targetNodeId: targetNode.id,
      // Svelvet-compatible fields (kept for compatibility)
      source: sourceNode.id,
      target: targetNode.id,
      type: 'default',
      animated: false,
      style: getConnectionStyle(connectionType),
      label: getConnectionLabel(connectionType),
      data: {
        connectionType
      }
    };
    
    // Add edge to canvas store
    canvas.addEdge(newEdge);
  }
  
  // Determine connection type based on GDPR element types
  function getConnectionType(sourceType, targetType) {
    // Data Subject to Personal Data
    if (sourceType === GDPR_ELEMENT_TYPES.DATA_SUBJECT && 
        targetType === GDPR_ELEMENT_TYPES.PERSONAL_DATA) {
      return 'data_flow';
    }
    
    // Personal Data to Data Category
    if (sourceType === GDPR_ELEMENT_TYPES.PERSONAL_DATA && 
        targetType === GDPR_ELEMENT_TYPES.DATA_CATEGORY) {
      return 'classification';
    }
    
    // Data Controller to Data Processor
    if (sourceType === GDPR_ELEMENT_TYPES.DATA_CONTROLLER && 
        targetType === GDPR_ELEMENT_TYPES.DATA_PROCESSOR) {
      return 'processing_instruction';
    }
    
    // Data Processor to Data Controller
    if (sourceType === GDPR_ELEMENT_TYPES.DATA_PROCESSOR && 
        targetType === GDPR_ELEMENT_TYPES.DATA_CONTROLLER) {
      return 'reporting';
    }
    
    // Legal Basis to Processing Activity
    if (sourceType === GDPR_ELEMENT_TYPES.LEGAL_BASIS) {
      return 'justification';
    }
    
    // Default connection type
    return 'generic';
  }
  
  // Get connection style based on type
  function getConnectionStyle(connectionType) {
    switch (connectionType) {
      case 'data_flow':
        return { stroke: '#3b82f6', strokeWidth: 2 }; // blue
      case 'classification':
        return { stroke: '#10b981', strokeWidth: 2 }; // green
      case 'processing_instruction':
        return { stroke: '#ef4444', strokeWidth: 2, strokeDasharray: '5,5' }; // red dashed
      case 'reporting':
        return { stroke: '#8b5cf6', strokeWidth: 2, strokeDasharray: '10,5' }; // purple dotted
      case 'justification':
        return { stroke: '#f59e0b', strokeWidth: 2 }; // amber
      default:
        return { stroke: '#94a3b8', strokeWidth: 2 }; // slate
    }
  }
  
  // Get connection label based on type
  function getConnectionLabel(connectionType) {
    switch (connectionType) {
      case 'data_flow':
        return 'contains';
      case 'classification':
        return 'classified as';
      case 'processing_instruction':
        return 'instructs';
      case 'reporting':
        return 'reports to';
      case 'justification':
        return 'justifies';
      default:
        return '';
    }
  }
  
  // Handle edge click events
  function handleEdgeClick(edge) {
    // Update selection store
    canvas.selectEdge(edge.id);
  }
  
  function getElementColor(type) {
    switch (type) {
      case GDPR_ELEMENT_TYPES.DATA_SUBJECT:
        return '#dbeafe'; // blue-100
      case GDPR_ELEMENT_TYPES.PERSONAL_DATA:
        return '#dcfce7'; // green-100
      case GDPR_ELEMENT_TYPES.DATA_CATEGORY:
        return '#fef3c7'; // yellow-100
      case GDPR_ELEMENT_TYPES.DATA_CONTROLLER:
        return '#ffe4e6'; // red-100
      case GDPR_ELEMENT_TYPES.DATA_PROCESSOR:
        return '#f0f9ff'; // sky-100
      case GDPR_ELEMENT_TYPES.LEGAL_BASIS:
        return '#f3e8ff'; // purple-100
      default:
        return '#f9fafb'; // gray-50
    }
  }
  
  function getElementBorderColor(type) {
    switch (type) {
      case GDPR_ELEMENT_TYPES.DATA_SUBJECT:
        return '#3b82f6'; // blue-500
      case GDPR_ELEMENT_TYPES.PERSONAL_DATA:
        return '#10b981'; // green-500
      case GDPR_ELEMENT_TYPES.DATA_CATEGORY:
        return '#f59e0b'; // amber-500
      case GDPR_ELEMENT_TYPES.DATA_CONTROLLER:
        return '#ef4444'; // red-500
      case GDPR_ELEMENT_TYPES.DATA_PROCESSOR:
        return '#0ea5e9'; // sky-500
      case GDPR_ELEMENT_TYPES.LEGAL_BASIS:
        return '#8b5cf6'; // violet-500
      default:
        return '#9ca3af'; // gray-400
      }
    }
  
    function getNodeGradient(type) {
      switch (type) {
        case GDPR_ELEMENT_TYPES.DATA_SUBJECT:
          return 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)'; // blue gradient
        case GDPR_ELEMENT_TYPES.PERSONAL_DATA:
          return 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)'; // green gradient
        case GDPR_ELEMENT_TYPES.DATA_CATEGORY:
          return 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)'; // yellow gradient
        case GDPR_ELEMENT_TYPES.DATA_CONTROLLER:
          return 'linear-gradient(135deg, #ffe4e6 0%, #fecaca 100%)'; // red gradient
        case GDPR_ELEMENT_TYPES.DATA_PROCESSOR:
          return 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)'; // sky gradient
        case GDPR_ELEMENT_TYPES.LEGAL_BASIS:
          return 'linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%)'; // purple gradient
        default:
          return 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)'; // gray gradient
      }
    }
  // Context menu state and actions
  let contextMenu = { visible: false, x: 0, y: 0, nodeId: null };
  let canvasWrapperEl;

  function showNodeContextMenu(event, node) {
    event.preventDefault();
    const rect = canvasWrapperEl ? canvasWrapperEl.getBoundingClientRect() : { left: 0, top: 0 };
    contextMenu = {
      visible: true,
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      nodeId: node.id
    };
  }

  function hideContextMenu() {
    if (contextMenu.visible) {
      contextMenu = { visible: false, x: 0, y: 0, nodeId: null };
    }
  }

  function deleteContextNode() {
    if (contextMenu.nodeId) {
      canvas.removeNode(contextMenu.nodeId);
      selectedNode = null;
    }
    hideContextMenu();
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
  class="canvas-wrapper"
  bind:this={canvasWrapperEl}
  role="application"
  aria-label="GDPR Data Mapping Canvas"
  style="cursor: {isPanning ? 'grabbing' : 'default'};"
  on:drop|capture={handleDrop}
  on:dragover={handleDragOver}
  on:mousedown={handleCanvasMouseDown}
  on:mousemove={handleCanvasMouseMove}
  on:mouseup={handleCanvasMouseUp}
  on:contextmenu={handleContextMenu}
>
  <!-- Canvas Background Pattern -->
  <svg class="canvas-pattern" aria-hidden="true">
    <defs>
      <pattern id="grid-pattern" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="1" fill="#e2e8f0" opacity="0.5" />
      </pattern>
      <radialGradient id="canvas-gradient" cx="50%" cy="50%" r="50%">
        <stop offset="0%" style="stop-color:#f8faff;stop-opacity:1" />
        <stop offset="100%" style="stop-color:#e8ecf8;stop-opacity:1" />
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#canvas-gradient)" />
    <rect width="100%" height="100%" fill="url(#grid-pattern)" />
  </svg>

  <div class="canvas-header">
    <div class="canvas-badge">
      <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path>
      </svg>
      <span>GDPR Data Mapping Canvas</span>
    </div>
    <div class="canvas-controls">
      <button class="zoom-btn" title="Zoom In">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"></path>
        </svg>
      </button>
      <button class="zoom-btn" title="Zoom Out">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7"></path>
        </svg>
      </button>
      <button class="zoom-btn" title="Reset View">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"></path>
        </svg>
      </button>
    </div>
  </div>
  
  <div class="svelvet-container" style="width: 100%; height: 100%; position: relative;">
      <!-- Edges overlay (custom) -->
      <svg class="absolute inset-0" style="width: 100%; height: 100%; transform: translate({canvasOffset.x}px, {canvasOffset.y}px); pointer-events: none;">
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="10" refY="5" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L10,5 L0,10 z" fill="url(#arrow-gradient)"></path>
          </marker>
          <linearGradient id="arrow-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
          </linearGradient>
          <filter id="edge-glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        {#each visibleEdges as e (e.id)}
          {#if getNodeById(e.sourceNodeId || e.source) && getNodeById(e.targetNodeId || e.target)}
            <line
              x1="{getAnchorPosition(getNodeById(e.sourceNodeId || e.source), 'out').x}"
              y1="{getAnchorPosition(getNodeById(e.sourceNodeId || e.source), 'out').y}"
              x2="{getAnchorPosition(getNodeById(e.targetNodeId || e.target), 'in').x}"
              y2="{getAnchorPosition(getNodeById(e.targetNodeId || e.target), 'in').y}"
              stroke="url(#arrow-gradient)"
              stroke-width="2"
              marker-end="url(#arrowhead)"
              filter="url(#edge-glow)"
              opacity="0.8"
              role="button"
              tabindex="0"
              aria-label="Canvas connection"
              style="pointer-events: auto; cursor: pointer; transition: opacity 0.2s;"
              on:click={() => handleEdgeClick(e)}
              on:keydown={(ev) => {
                if (ev.key === 'Enter' || ev.key === ' ' || ev.code === 'Space') {
                  ev.preventDefault();
                  handleEdgeClick(e);
                }
              }}
              on:mouseenter={(event) => {
                const target = event.target;
                if (target instanceof SVGElement) {
                  target.setAttribute('opacity', '1');
                }
              }}
              on:mouseleave={(event) => {
                const target = event.target;
                if (target instanceof SVGElement) {
                  target.setAttribute('opacity', '0.8');
                }
              }}
            />
          {/if}
        {/each}
        {#if connecting && connectionStart}
          {#if getNodeById(connectionStart.nodeId)}
            <line
              x1="{getAnchorPosition(getNodeById(connectionStart.nodeId), 'out').x}"
              y1="{getAnchorPosition(getNodeById(connectionStart.nodeId), 'out').y}"
              x2="{connectPointer.x}"
              y2="{connectPointer.y}"
              stroke="url(#arrow-gradient)"
              stroke-width="2"
              stroke-dasharray="5,5"
              marker-end="url(#arrowhead)"
              opacity="0.6"
            />
          {/if}
        {/if}
      </svg>
      <div style="transform: translate({canvasOffset.x}px, {canvasOffset.y}px); pointer-events: none;">
        {#each visibleNodes as node (node.id)}
        <div
          data-node-id={node.id}
          role="button"
          tabindex="0"
          class="cursor-pointer hover:shadow-lg transition-all"
          class:ring-4={selectedNode?.id === node.id}
          class:ring-blue-500={selectedNode?.id === node.id}
          class:ring-opacity-50={selectedNode?.id === node.id}
          style="
            position: absolute;
            left: {node.position.x}px;
            top: {node.position.y}px;
            width: {node.width}px;
            height: {node.height}px;
            background-color: {node.backgroundColor};
            border: {selectedNode?.id === node.id ? '3px' : '2px'} solid {selectedNode?.id === node.id ? '#3b82f6' : node.borderColor};
            border-radius: 8px;
            padding: 8px;
            box-shadow: {selectedNode?.id === node.id ? '0 4px 12px rgba(59, 130, 246, 0.4)' : '0 2px 4px rgba(0,0,0,0.1)'};
            user-select: none;
            z-index: {selectedNode?.id === node.id ? 20 : 10};
            pointer-events: auto;
          "
          on:mousedown|stopPropagation={(e) => {
            console.log('[DEBUG] Node mousedown event:', {
              nodeId: node.id,
              button: e.button,
              altKey: e.altKey,
              isPanning: isPanning,
              nodesDraggable: true
            });
            if (!e.altKey && e.button === 0) {
              startNodeDrag(e, node);
            }
          }}
          on:click|stopPropagation={(e) => {
            // Also handle click for accessibility
            if (!isPanning) {
              e.preventDefault();
              handleNodeClick(node);
            }
          }}
          on:keydown|stopPropagation={(ev) => {
            if (ev.key === 'Enter' || ev.key === ' ' || ev.code === 'Space') {
              ev.preventDefault();
              handleNodeClick(node);
            }
          }}
          on:contextmenu|stopPropagation|preventDefault={(e) => showNodeContextMenu(e, node)}
        >
          <div class="text-sm font-medium pointer-events-none">{node.data.name}</div>
          <div class="text-xs text-gray-600 mt-1 pointer-events-none">{node.data.type}</div>
 
          <!-- Input handle (left) -->
          <div
            data-handle="in"
            title="Input"
            role="button"
            tabindex="0"
            aria-label="Input handle"
            style="
              position: absolute;
              left: -6px;
              top: {node.height / 2 - 6}px;
              width: 12px;
              height: 12px;
              border-radius: 50%;
              background: #6b7280;
              border: 2px solid white;
              cursor: crosshair;
            "
            on:mouseup|stopPropagation|preventDefault={() => completeConnectionToNode(node)}
            on:keydown|stopPropagation|preventDefault={(ev) => {
              if (ev.key === 'Enter' || ev.key === ' ' || ev.code === 'Space') {
                completeConnectionToNode(node);
              }
            }}
          ></div>
 
          <!-- Output handle (right) -->
          <div
            data-handle="out"
            title="Output"
            role="button"
            tabindex="0"
            aria-label="Output handle"
            style="
              position: absolute;
              right: -6px;
              top: {node.height / 2 - 6}px;
              width: 12px;
              height: 12px;
              border-radius: 50%;
              background: #2563eb;
              border: 2px solid white;
              cursor: crosshair;
            "
            on:mousedown|stopPropagation|preventDefault={() => startConnectionFromNode(node)}
            on:keydown|stopPropagation|preventDefault={(ev) => {
              if (ev.key === 'Enter' || ev.key === ' ' || ev.code === 'Space') {
                startConnectionFromNode(node);
              }
            }}
          ></div>
        </div>
      {/each}
    </div>
  </div>

  {#if contextMenu.visible}
    <ul
      class="context-menu"
      role="menu"
      style="left: {contextMenu.x}px; top: {contextMenu.y}px;"
      on:mousedown|stopPropagation
      on:contextmenu|stopPropagation|preventDefault
    >
      <li
        role="menuitem"
        tabindex="0"
        class="context-menu-item"
        on:click={deleteContextNode}
        on:keydown={(ev) => {
          if (ev.key === 'Enter' || ev.key === ' ' || ev.code === 'Space') {
            ev.preventDefault();
            deleteContextNode();
          }
        }}
      >
        Delete Element
      </li>
    </ul>
  {/if}
  
  <style>
    .canvas-wrapper {
      width: 100%;
      height: 100%;
      position: relative;
      overflow: hidden;
      background: #f8faff;
    }
  
    .canvas-pattern {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }
  
    .canvas-header {
      position: absolute;
      top: 1rem;
      left: 1rem;
      right: 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      z-index: 10;
      pointer-events: none;
    }
  
    .canvas-badge {
      display: inline-flex;
      align-items: center;
      padding: 0.5rem 1rem;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.95) 100%);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(226, 232, 240, 0.8);
      border-radius: 0.75rem;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      font-size: 0.875rem;
      font-weight: 600;
      color: #4a5568;
      pointer-events: auto;
    }
  
    .canvas-controls {
      display: flex;
      gap: 0.5rem;
      pointer-events: auto;
    }
  
    .zoom-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.95) 100%);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(226, 232, 240, 0.8);
      border-radius: 0.5rem;
      color: #4a5568;
      cursor: pointer;
      transition: all 0.2s ease;
    }
  
    .zoom-btn:hover {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      transform: scale(1.1);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
    }
  
    .node-element {
      position: absolute;
      cursor: move;
      background: var(--node-gradient);
      border: 2px solid var(--node-border);
      border-radius: 12px;
      padding: 0;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      pointer-events: auto;
      user-select: none;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      overflow: hidden;
    }
  
    .node-element::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, transparent 60%);
      pointer-events: none;
    }
  
    .node-element:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    }
  
    .node-selected {
      transform: scale(1.05);
      box-shadow: 0 12px 32px rgba(102, 126, 234, 0.25);
      border-width: 3px;
    }
  
    .node-content {
      padding: 12px;
      height: 100%;
      display: flex;
      flex-direction: column;
      position: relative;
      z-index: 1;
    }
  
    .node-header {
      display: flex;
      align-items: center;
      margin-bottom: 4px;
    }
  
    .node-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      background: rgba(255, 255, 255, 0.5);
      border-radius: 6px;
      margin-right: 8px;
      color: var(--node-border);
    }
  
    .node-title {
      font-weight: 600;
      font-size: 0.875rem;
      color: #1a202c;
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  
    .node-type {
      font-size: 0.75rem;
      color: #4a5568;
      opacity: 0.8;
      margin-bottom: 4px;
    }
  
    .node-description {
      font-size: 0.75rem;
      color: #718096;
      line-height: 1.3;
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
  
    .node-anchor {
      position: absolute;
      width: 16px;
      height: 16px;
      cursor: crosshair;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.2s ease;
    }
  
    .node-element:hover .node-anchor {
      opacity: 1;
    }
  
    .anchor-out {
      right: -8px;
      top: 50%;
      transform: translateY(-50%);
    }
  
    .anchor-in {
      left: -8px;
      top: 50%;
      transform: translateY(-50%);
    }
  
    .anchor-dot {
      width: 12px;
      height: 12px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: 2px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
      transition: transform 0.2s ease;
    }
  
    .node-anchor:hover .anchor-dot {
      transform: scale(1.3);
    }
  
    .svelvet-container {
      width: 100%;
      height: 100%;
      position: relative;
    }
    /* Context menu styles */
    .context-menu {
      position: absolute;
      z-index: 50;
      min-width: 160px;
      background: #ffffff;
      border: 1px solid rgba(226, 232, 240, 0.9);
      border-radius: 0.5rem;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
      padding: 4px;
    }

    .context-menu-item {
      padding: 8px 12px;
      font-size: 0.875rem;
      color: #1f2937;
      cursor: pointer;
      border-radius: 0.375rem;
      user-select: none;
    }

    .context-menu-item:hover {
      background: #f3f4f6;
    }
  </style>
</div>