# Backend Structure Document
## GDPR Data Mapping Tool
Note: Client-Side Application
This is a purely client-side application with no traditional backend. This document outlines the client-side data handling, storage, and processing architecture.
1. Client-Side Architecture
1.1 Data Layer
CopyClient-Side Data Management
├── Browser Storage
│   ├── IndexedDB (Primary Storage)
│   ├── LocalStorage (Settings)
│   └── SessionStorage (Temporary State)
├── File System API
│   ├── Project Save/Load
│   └── Export Functions
└── Memory State
    ├── Svelte Stores
    └── Runtime Cache
2. Data Models
2.1 Project Schema
javascriptCopy// Project data structure
const ProjectSchema = {
  id: 'uuid-v4',
  version: '1.0.0',
  metadata: {
    name: 'Project Name',
    description: 'Project Description',
    created: 'ISO-8601-timestamp',
    modified: 'ISO-8601-timestamp',
    author: 'User Name'
  },
  canvas: {
    nodes: [
      {
        id: 'node-uuid',
        type: 'controller|processor|subject|category|activity|basis|storage',
        position: { x: 100, y: 100 },
        data: {
          label: 'Node Label',
          description: 'Node Description',
          properties: {
            // Type-specific properties
          },
          validation: {
            status: 'valid|warning|error',
            messages: []
          }
        }
      }
    ],
    edges: [
      {
        id: 'edge-uuid',
        source: 'node-uuid-1',
        target: 'node-uuid-2',
        type: 'dataflow|processing|storage|transfer',
        data: {
          label: 'Edge Label',
          properties: {
            encrypted: true,
            dataTypes: [],
            retention: '30 days'
          }
        }
      }
    ],
    viewport: {
      zoom: 1,
      x: 0,
      y: 0
    }
  },
  compliance: {
    lastValidation: 'ISO-8601-timestamp',
    status: 'compliant|warnings|errors',
    report: []
  }
};
3. Storage Management
3.1 IndexedDB Structure
javascriptCopy// db.js - IndexedDB management
const DB_NAME = 'GDPRMapperDB';
const DB_VERSION = 1;

const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Projects store
      if (!db.objectStoreNames.contains('projects')) {
        const projectStore = db.createObjectStore('projects', { keyPath: 'id' });
        projectStore.createIndex('modified', 'metadata.modified', { unique: false });
        projectStore.createIndex('name', 'metadata.name', { unique: false });
      }
      
      // Templates store
      if (!db.objectStoreNames.contains('templates')) {
        db.createObjectStore('templates', { keyPath: 'id' });
      }
      
      // Preferences store
      if (!db.objectStoreNames.contains('preferences')) {
        db.createObjectStore('preferences', { keyPath: 'key' });
      }
    };
  });
};
3.2 Storage API
javascriptCopy// storage.js - Storage interface
export class StorageManager {
  async saveProject(project) {
    const db = await initDB();
    const tx = db.transaction(['projects'], 'readwrite');
    const store = tx.objectStore('projects');
    
    project.metadata.modified = new Date().toISOString();
    await store.put(project);
    
    return project.id;
  }
  
  async loadProject(projectId) {
    const db = await initDB();
    const tx = db.transaction(['projects'], 'readonly');
    const store = tx.objectStore('projects');
    
    return store.get(projectId);
  }
  
  async listProjects() {
    const db = await initDB();
    const tx = db.transaction(['projects'], 'readonly');
    const store = tx.objectStore('projects');
    const index = store.index('modified');
    
    return index.getAll();
  }
  
  async deleteProject(projectId) {
    const db = await initDB();
    const tx = db.transaction(['projects'], 'readwrite');
    const store = tx.objectStore('projects');
    
    return store.delete(projectId);
  }
}
4. File System Operations
4.1 Project File Format
javascriptCopy// File format: .gdprmap (JSON)
{
  "format": "gdprmap",
  "version": "1.0.0",
  "project": { /* Project Schema */ }
}
4.2 File Operations
javascriptCopy// file-operations.js
export async function saveProjectToFile(project) {
  const fileData = {
    format: 'gdprmap',
    version: '1.0.0',
    project: project
  };
  
  const blob = new Blob([JSON.stringify(fileData, null, 2)], {
    type: 'application/json'
  });
  
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${project.metadata.name}.gdprmap`;
  a.click();
}

export async function loadProjectFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.format !== 'gdprmap') {
          throw new Error('Invalid file format');
        }
        resolve(data.project);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.readAsText(file);
  });
}
5. Business Logic
5.1 GDPR Validation Engine
javascriptCopy// validation/gdpr-validator.js
export class GDPRValidator {
  constructor(project) {
    this.project = project;
    this.rules = this.loadValidationRules();
  }
  
  validate() {
    const report = {
      timestamp: new Date().toISOString(),
      errors: [],
      warnings: [],
      info: []
    };
    
    // Check for required elements
    this.validateRequiredElements(report);
    
    // Check legal basis
    this.validateLegalBasis(report);
    
    // Check data retention
    this.validateDataRetention(report);
    
    // Check cross-border transfers
    this.validateCrossBorderTransfers(report);
    
    // Check security measures
    this.validateSecurityMeasures(report);
    
    return report;
  }
  
  validateRequiredElements(report) {
    const nodes = this.project.canvas.nodes;
    
    // Must have at least one controller
    const controllers = nodes.filter(n => n.type === 'controller');
    if (controllers.length === 0) {
      report.errors.push({
        type: 'MISSING_CONTROLLER',
        message: 'At least one data controller must be defined'
      });
    }
    
    // Must have data categories
    const categories = nodes.filter(n => n.type === 'category');
    if (categories.length === 0) {
      report.errors.push({
        type: 'MISSING_CATEGORIES',
        message: 'Data categories must be specified'
      });
    }
  }
  
  // Additional validation methods...
}
6. Export Engines
6.1 PDF Export
javascriptCopy// export/pdf-exporter.js
import jsPDF from 'jspdf';

export class PDFExporter {
  export(project) {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });
    
    // Add title
    doc.setFontSize(20);
    doc.text(project.metadata.name, 20, 20);
    
    // Add metadata
    doc.setFontSize(12);
    doc.text(`Created: ${project.metadata.created}`, 20, 30);
    doc.text(`Modified: ${project.metadata.modified}`, 20, 35);
    
    // Render canvas as image
    const canvasElement = document.querySelector('#gdpr-canvas');
    const canvasImage = this.canvasToImage(canvasElement);
    doc.addImage(canvasImage, 'PNG', 20, 45, 250, 140);
    
    // Add compliance report
    this.addComplianceReport(doc, project.compliance, 200);
    
    return doc;
  }
  
  canvasToImage(canvas) {
    // Convert SVG or Canvas to image data
    // Implementation details...
  }
}
6.2 ASCII Export
javascriptCopy// export/ascii-exporter.js
export class ASCIIExporter {
  export(project) {
    const nodes = project.canvas.nodes;
    const edges = project.canvas.edges;
    
    // Build ASCII representation
    let ascii = this.generateHeader(project);
    ascii += this.generateNodeDiagram(nodes, edges);
    ascii += this.generateLegend(nodes);
    
    return ascii;
  }
  
  generateNodeDiagram(nodes, edges) {
    // Create ASCII art representation
    // Using box drawing characters: ┌─┐│└┘├┤┬┴┼
    // Example output:
    /*
    ┌─────────────┐     ┌──────────────┐
    │ Controller  │────>│  Processor   │
    └─────────────┘     └──────────────┘
           │                    │
           v                    v
    ┌─────────────┐     ┌──────────────┐
    │ Data Subject│     │ Data Storage │
    └─────────────┘     └──────────────┘
    */
  }
}
6.3 Mermaid Export
javascriptCopy// export/mermaid-exporter.js
export class MermaidExporter {
  export(project) {
    let mermaid = 'graph LR\n';
    
    // Add nodes
    project.canvas.nodes.forEach(node => {
      const label = this.sanitizeLabel(node.data.label);
      mermaid += `  ${node.id}[${label}]\n`;
    });
    
    // Add edges
    project.canvas.edges.forEach(edge => {
      const label = edge.data.label ? `|${this.sanitizeLabel(edge.data.label)}|` : '';
      mermaid += `  ${edge.source} -->${label} ${edge.target}\n`;
    });
    
    // Add styling
    mermaid += this.generateStyling(project);
    
    return mermaid;
  }
  
  sanitizeLabel(label) {
    // Remove characters that break Mermaid syntax
    return label
      .replace(/"/g, "'")
      .replace(/[()]/g, '')
      .replace(/[\[\]]/g, '');
  }
}
7. Template Management
7.1 Built-in Templates
javascriptCopy// templates/index.js
export const templates = [
  {
    id: 'crm-partner-sharing',
    name: 'CRM Partner Data Sharing',
    description: 'Template for sharing customer data with business partners',
    category: 'data-sharing',
    project: { /* Pre-configured project */ }
  },
  {
    id: 'employee-data-processing',
    name: 'Employee Data Processing',
    description: 'Template for HR data processing workflows',
    category: 'hr',
    project: { /* Pre-configured project */ }
  },
  // Additional templates...
];
8. Utility Functions
8.1 UUID Generation
javascriptCopy// utils/uuid.js
export function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
8.2 Auto-save Manager
javascriptCopy// utils/autosave.js
export class AutoSaveManager {
  constructor(storageManager, interval = 120000) { // 2 minutes
    this.storageManager = storageManager;
    this.interval = interval;
    this.timer = null;
  }
  
  start(projectStore) {
    this.stop();
    
    this.timer = setInterval(async () => {
      const project = projectStore.get();
      if (project && project.id) {
        await this.storageManager.saveProject(project);
        console.log('Auto-saved project:', project.id);
      }
    }, this.interval);
  }
  
  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
9. Error Handling
9.1 Error Classes
javascriptCopy// utils/errors.js
export class StorageError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'StorageError';
    this.code = code;
  }
}

export class ValidationError extends Error {
  constructor(message, validationReport) {
    super(message);
    this.name = 'ValidationError';
    this.report = validationReport;
  }
}

export class ExportError extends Error {
  constructor(message, format) {
    super(message);
    this.name = 'ExportError';
    this.format = format;
  }
}
10. Performance Optimization
10.1 Caching Strategy
javascriptCopy// utils/cache.js
export class CacheManager {
  constructor() {
    this.cache = new Map();
  }
  
  set(key, value, ttl = 3600000) { // 1 hour default
    this.cache.set(key, {
      value,
      expiry: Date.now() + ttl
    });
  }
  
  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    
    return item.value;
  }
  
  clear() {
    this.cache.clear();
  }
}
</artifact>
