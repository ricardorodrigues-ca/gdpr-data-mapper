/**
 * File Operations Utility
 * 
 * Handles file import/export operations for GDPR data mapping projects.
 */

/**
 * Save a project to a file
 * @param {Object} projectData - The project data to save
 * @returns {Promise<void>}
 */
export async function saveProjectToFile(projectData) {
  try {
    // Convert project data to JSON
    const projectJson = JSON.stringify(projectData, null, 2);
    
    // Create a Blob with the JSON data
    const blob = new Blob([projectJson], { type: 'application/json' });
    
    // Create a download link
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectData.name || 'gdpr-map'}.json`;
    
    // Trigger the download
    document.body.appendChild(a);
    a.click();
    
    // Clean up
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 0);
  } catch (error) {
    console.error('Failed to save project to file:', error);
    throw error;
  }
}

/**
 * Load a project from a file
 * @returns {Promise<Object|null>}
 */
export async function loadProjectFromFile() {
  return new Promise((resolve) => {
    try {
      // Create a file input element
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      
      // Handle file selection
      input.onchange = async (event) => {
        const file = event.target.files[0];
        if (!file) {
          resolve(null);
          return;
        }
        
        try {
          // Read the file content
          const reader = new FileReader();
          reader.onload = (e) => {
            try {
              const projectData = JSON.parse(e.target.result);
              resolve(projectData);
            } catch (parseError) {
              console.error('Failed to parse project file:', parseError);
              alert('Invalid project file format.');
              resolve(null);
            }
          };
          reader.onerror = () => {
            console.error('Failed to read project file');
            alert('Failed to read project file.');
            resolve(null);
          };
          reader.readAsText(file);
        } catch (error) {
          console.error('Failed to load project from file:', error);
          alert('Failed to load project from file.');
          resolve(null);
        }
      };
      
      // Trigger the file selection dialog
      input.click();
    } catch (error) {
      console.error('Failed to create file input:', error);
      resolve(null);
    }
  });
}

/**
 * Import a project from a file and load it into the application
 * @param {Object} projectStore - The project store to load the data into
 * @param {Object} canvasStore - The canvas store to load the data into
 * @returns {Promise<boolean>}
 */
export async function importProjectFromFile(projectStore, canvasStore) {
  try {
    const projectData = await loadProjectFromFile();
    
    if (!projectData) {
      return false;
    }
    
    // Validate project data structure
    if (!projectData.id || !projectData.name) {
      alert('Invalid project file: missing required fields.');
      return false;
    }
    
    // Load project metadata
    projectStore.updateMetadata({
      id: projectData.id,
      name: projectData.name,
      createdAt: projectData.createdAt,
      lastModified: projectData.lastModified,
      version: projectData.version
    });
    
    // Load canvas data if it exists
    if (projectData.canvas) {
      // Reset the canvas first
      canvasStore.reset();
      
      // Add nodes
      if (projectData.canvas.nodes && Array.isArray(projectData.canvas.nodes)) {
        projectData.canvas.nodes.forEach(node => {
          canvasStore.addNode(node);
        });
      }
      
      // Add edges
      if (projectData.canvas.edges && Array.isArray(projectData.canvas.edges)) {
        projectData.canvas.edges.forEach(edge => {
          canvasStore.addEdge(edge);
        });
      }
    }
    
    return true;
  } catch (error) {
    console.error('Failed to import project:', error);
    alert('Failed to import project. Check console for details.');
    return false;
  }
}