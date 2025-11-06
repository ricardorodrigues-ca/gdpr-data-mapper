/**
 * File operations service for importing/exporting .gdprmap files
 */

/**
 * Export the current project as a .gdprmap file
 * @param {Object} projectData - The project data to export
 * @param {string} filename - The filename to save as (without extension)
 */
export function exportProject(projectData, filename = 'gdpr-map') {
  // Add export metadata
  const exportData = {
    ...projectData,
    exportedAt: new Date().toISOString(),
    formatVersion: '1.0.0'
  };
  
  // Convert to JSON string
  const jsonData = JSON.stringify(exportData, null, 2);
  
  // Create blob and download
  const blob = new Blob([jsonData], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.gdprmap`;
  document.body.appendChild(a);
  a.click();
  
  // Clean up
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}

/**
 * Import a project from a .gdprmap file
 * @param {File} file - The .gdprmap file to import
 * @returns {Promise<Object>} The imported project data
 */
export function importProject(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const projectData = JSON.parse(event.target.result);
        
        // Validate the imported data
        if (!isValidProjectData(projectData)) {
          throw new Error('Invalid project data format');
        }
        
        // Process the imported data
        const processedData = processImportedData(projectData);
        resolve(processedData);
      } catch (error) {
        reject(new Error(`Failed to import project: ${error.message}`));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsText(file);
  });
}

/**
 * Validate imported project data
 * @param {Object} data - The data to validate
 * @returns {boolean} Whether the data is valid
 */
function isValidProjectData(data) {
  // Check required fields
  if (!data.id || !data.name || !data.version) {
    return false;
  }
  
  // Check canvas structure
  if (!data.canvas || typeof data.canvas !== 'object') {
    return false;
  }
  
  // Check nodes array
  if (!Array.isArray(data.canvas.nodes)) {
    return false;
  }
  
  // Check edges array
  if (!Array.isArray(data.canvas.edges)) {
    return false;
  }
  
  // Check viewport
  if (!data.canvas.viewport || typeof data.canvas.viewport !== 'object') {
    return false;
  }
  
  return true;
}

/**
 * Process imported data to ensure compatibility
 * @param {Object} data - The imported data
 * @returns {Object} The processed data
 */
function processImportedData(data) {
  // Ensure all nodes have required properties
  const processedNodes = data.canvas.nodes.map(node => ({
    id: node.id || generateId(),
    type: node.type || 'unknown',
    position: node.position || { x: 0, y: 0 },
    data: node.data || {},
    ...node
  }));
  
  // Ensure all edges have required properties
  const processedEdges = data.canvas.edges.map(edge => ({
    id: edge.id || generateId(),
    source: edge.source || '',
    target: edge.target || '',
    type: edge.type || 'default',
    data: edge.data || {},
    ...edge
  }));
  
  // Ensure viewport has all properties
  const processedViewport = {
    x: data.canvas.viewport.x || 0,
    y: data.canvas.viewport.y || 0,
    zoom: data.canvas.viewport.zoom || 1,
    ...data.canvas.viewport
  };
  
  return {
    ...data,
    canvas: {
      ...data.canvas,
      nodes: processedNodes,
      edges: processedEdges,
      viewport: processedViewport
    }
  };
}

/**
 * Generate a random ID
 * @returns {string} A random ID
 */
function generateId() {
  return Math.random().toString(36).substr(2, 9);
}