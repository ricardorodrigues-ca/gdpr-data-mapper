<script>
  import { onMount } from 'svelte';
  import { project, canvas } from '../../stores/project.js';
  import { saveProjectToFile, loadProjectFromFile, importProjectFromFile } from '../../utils/fileOperations';
  import { jsPDF } from 'jspdf';
  
  // Toolbar actions
  function handleNewProject() {
    if (confirm('Are you sure you want to create a new project? All unsaved changes will be lost.')) {
      project.create('New GDPR Map');
    }
  }
  
  async function handleSaveProject() {
    try {
      await project.save();
      alert('Project saved successfully!');
    } catch (error) {
      console.error('Failed to save project:', error);
      alert('Failed to save project. Check console for details.');
    }
  }
  
  async function handleExportJSON() {
    try {
      // Get current project data
      const currentProject = await new Promise(resolve => {
        const unsubscribe = project.subscribe(proj => {
          resolve(proj);
          unsubscribe();
        });
      });
      
      // Get canvas data
      const currentCanvas = await new Promise(resolve => {
        const unsubscribe = canvas.subscribe(canvasData => {
          resolve(canvasData);
          unsubscribe();
        });
      });
      
      // Extract the present state if using history wrapper
      const projectData = currentProject.present || currentProject;
      
      // Combine project metadata with canvas data
      const exportData = {
        ...projectData,
        canvas: {
          nodes: currentCanvas.nodes || [],
          edges: currentCanvas.edges || [],
          scale: currentCanvas.scale || 1,
          position: currentCanvas.position || { x: 0, y: 0 }
        }
      };
      
      console.log('✅ Exporting project with', exportData.canvas.nodes.length, 'nodes and', exportData.canvas.edges.length, 'edges');
      
      // Export to file
      await saveProjectToFile(exportData);
    } catch (error) {
      console.error('Failed to export project:', error);
      alert('Failed to export project. Check console for details.');
    }
  }
  
  async function handleImport() {
    try {
      const success = await importProjectFromFile(project, canvas);
      if (success) {
        alert('Project imported successfully!');
      }
    } catch (error) {
      console.error('Failed to import project:', error);
      alert('Failed to import project. Check console for details.');
    }
  }
  
  async function handleExportPDF() {
    try {
      // Lazy load jsPDF to reduce initial bundle size
      const { jsPDF } = await import('jspdf');
      
      // Get canvas data
      const canvasData = await new Promise(resolve => {
        const unsubscribe = canvas.subscribe(data => {
          resolve(data);
          unsubscribe();
        });
      });
      
      // Create a new PDF
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [800, 600]
      });
      
      // Add title
      doc.setFontSize(20);
      doc.text('GDPR Data Map', 400, 30, { align: 'center' });
      
      // Add project name
      const projectName = await new Promise(resolve => {
        const unsubscribe = project.subscribe(proj => {
          const p = (proj && 'present' in proj) ? proj.present : proj;
          resolve(p?.name);
          unsubscribe();
        });
      });
      
      doc.setFontSize(14);
      doc.text(`Project: ${projectName}`, 400, 50, { align: 'center' });
      
      // Add nodes information
      doc.setFontSize(12);
      let yPos = 80;
      
      if (canvasData.nodes.length > 0) {
        doc.text('Data Elements:', 20, yPos);
        yPos += 15;
        
        canvasData.nodes.forEach((node, index) => {
          const elementData = node.data;
          doc.text(`${index + 1}. ${elementData.name || 'Unnamed Element'} (${elementData.type})`, 30, yPos);
          yPos += 12;
          
          if (elementData.description) {
            doc.setFontSize(10);
            doc.text(elementData.description, 40, yPos);
            doc.setFontSize(12);
            yPos += 15;
          }
          
          // Add some spacing
          yPos += 5;
          
          // Add new page if needed
          if (yPos > 550) {
            doc.addPage();
            yPos = 30;
          }
        });
      } else {
        doc.text('No data elements in this map.', 20, yPos);
      }
      
      // Save the PDF
      doc.save(`${projectName || 'gdpr-map'}.pdf`);
    } catch (error) {
      console.error('Failed to export PDF:', error);
      alert('Failed to export PDF. Check console for details.');
    }
  }
  
  async function handleExportImage() {
    try {
      // Get the canvas element
      const canvasElement = document.querySelector('#svelvet-canvas');
      if (!(canvasElement instanceof HTMLElement)) {
        throw new Error('Canvas element not found or not an HTMLElement');
      }
      
      // Create a temporary canvas for higher quality export
      const tempCanvas = document.createElement('canvas');
      const ctx = tempCanvas.getContext('2d');
      const rect = canvasElement.getBoundingClientRect();
      
      // Set dimensions with higher resolution for better quality
      const scale = 2;
      tempCanvas.width = rect.width * scale;
      tempCanvas.height = rect.height * scale;
      
      // Scale context for high DPI
      ctx.scale(scale, scale);
      
      // Use html2canvas to render the canvas element to our temporary canvas
      const html2canvas = (await import('html2canvas')).default;
      await html2canvas(canvasElement, {
        canvas: tempCanvas,
        backgroundColor: '#ffffff',
        scale: scale,
        useCORS: true,
        logging: false
      });
      
      // Convert to data URL and trigger download
      const dataUrl = tempCanvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'gdpr-map.png';
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Failed to export image:', error);
      alert('Failed to export image. Check console for details.');
    }
  }
  
  function handleUndo() {
    project.undo();
  }
  
  function handleRedo() {
    project.redo();
  }
</script>

<div class="toolbar-container">
  <div class="toolbar-inner">
    <button
      class="btn-toolbar btn-new"
      on:click={handleNewProject}
    >
      <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
      </svg>
      New
    </button>
    <button
      class="btn-toolbar btn-save"
      on:click={handleSaveProject}
    >
      <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V2"></path>
      </svg>
      Save
    </button>
    <div class="toolbar-divider"></div>
    <button
      class="btn-toolbar btn-action"
      on:click={handleUndo}
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"></path>
      </svg>
    </button>
    <button
      class="btn-toolbar btn-action"
      on:click={handleRedo}
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 10h-10a8 8 0 00-8 8v2m18-10l-6 6m6-6l-6-6"></path>
      </svg>
    </button>
    <div class="toolbar-divider"></div>
    
    <!-- File operations dropdown -->
    <div class="dropdown-container">
      <button
        class="btn-toolbar btn-dropdown"
        on:click={() => {
          const dropdown = document.getElementById('file-dropdown');
          dropdown.classList.toggle('hidden');
        }}
      >
        <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"></path>
        </svg>
        File
        <svg class="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
        </svg>
      </button>
      
      <div id="file-dropdown" class="dropdown-menu hidden">
        <button
          class="dropdown-item"
          on:click={handleImport}
        >
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
          </svg>
          Import Project
        </button>
        <button
          class="dropdown-item"
          on:click={handleExportJSON}
        >
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
          </svg>
          Export as JSON
        </button>
      </div>
    </div>
    
    <!-- Export dropdown -->
    <div class="dropdown-container">
      <button
        class="btn-toolbar btn-export"
        on:click={() => {
          const dropdown = document.getElementById('export-dropdown');
          dropdown.classList.toggle('hidden');
        }}
      >
        <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path>
        </svg>
        Export
        <svg class="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
        </svg>
      </button>
      
      <div id="export-dropdown" class="dropdown-menu hidden">
        <button
          class="dropdown-item"
          on:click={handleExportPDF}
        >
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
          </svg>
          Export as PDF
        </button>
        <button
          class="dropdown-item"
          on:click={handleExportImage}
        >
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
          </svg>
          Export as Image
        </button>
      </div>
    </div>
  </div>
</div>

<style>
  .toolbar-container {
    background: linear-gradient(180deg, #ffffff 0%, #fafbfc 100%);
    border-bottom: 1px solid rgba(226, 232, 240, 0.8);
    padding: 0.75rem 1rem;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  }

  .toolbar-inner {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .btn-toolbar {
    display: inline-flex;
    align-items: center;
    padding: 0.5rem 1rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    font-weight: 500;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    border: none;
    cursor: pointer;
    position: relative;
    overflow: hidden;
  }

  .btn-toolbar:hover {
    transform: translateY(-1px);
  }

  .btn-toolbar:active {
    transform: translateY(0);
  }

  .btn-new {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    box-shadow: 0 2px 8px rgba(102, 126, 234, 0.25);
  }

  .btn-new:hover {
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.35);
  }

  .btn-save {
    background: linear-gradient(135deg, #13B497 0%, #59D4A4 100%);
    color: white;
    box-shadow: 0 2px 8px rgba(19, 180, 151, 0.25);
  }

  .btn-save:hover {
    box-shadow: 0 4px 12px rgba(19, 180, 151, 0.35);
  }

  .btn-action {
    background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
    color: #4a5568;
    border: 1px solid rgba(226, 232, 240, 0.8);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  }

  .btn-action:hover {
    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    border-color: rgba(203, 213, 224, 1);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
  }

  .btn-dropdown {
    background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
    color: #4a5568;
    border: 1px solid rgba(226, 232, 240, 0.8);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  }

  .btn-dropdown:hover {
    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    border-color: rgba(203, 213, 224, 1);
  }

  .btn-export {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    color: white;
    box-shadow: 0 2px 8px rgba(240, 147, 251, 0.25);
  }

  .btn-export:hover {
    box-shadow: 0 4px 12px rgba(240, 147, 251, 0.35);
  }

  .toolbar-divider {
    width: 1px;
    height: 24px;
    background: linear-gradient(180deg, transparent 0%, #e2e8f0 50%, transparent 100%);
    margin: 0 0.25rem;
  }

  .dropdown-container {
    position: relative;
  }

  .dropdown-menu {
    position: absolute;
    left: 0;
    margin-top: 0.5rem;
    min-width: 200px;
    background: white;
    border-radius: 0.75rem;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
    border: 1px solid rgba(226, 232, 240, 0.8);
    padding: 0.5rem;
    z-index: 50;
    animation: fadeIn 0.2s ease-out;
  }

  .dropdown-item {
    display: flex;
    align-items: center;
    width: 100%;
    padding: 0.625rem 0.75rem;
    text-align: left;
    font-size: 0.875rem;
    color: #4a5568;
    background: transparent;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .dropdown-item:hover {
    background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%);
    color: #2d3748;
    transform: translateX(2px);
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>