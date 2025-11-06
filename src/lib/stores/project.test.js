import { describe, it, expect, beforeEach } from 'vitest';
import { project, canvas, selection } from './project';

describe('Project Stores', () => {
  beforeEach(() => {
    // Reset stores to initial state
    project.create('Test Project');
    canvas.reset();
    selection.clear();
  });

  describe('Project Store', () => {
    it('should create a new project with default values', () => {
      let projectData;
      const unsubscribe = project.subscribe(data => {
        projectData = data;
      });
      
      expect(projectData).toBeDefined();
      expect(projectData.id).toBeDefined();
      expect(projectData.name).toBe('Test Project');
      expect(projectData.version).toBe('1.0.0');
      
      unsubscribe();
    });

    it('should update project metadata', () => {
      let projectData;
      const unsubscribe = project.subscribe(data => {
        projectData = data;
      });
      
      project.updateMetadata({ name: 'Updated Project Name' });
      
      expect(projectData.name).toBe('Updated Project Name');
      expect(projectData.lastModified).toBeDefined();
      
      unsubscribe();
    });
  });

  describe('Canvas Store', () => {
    it('should add and remove nodes', () => {
      let canvasData;
      const unsubscribe = canvas.subscribe(data => {
        canvasData = data;
      });
      
      const node = { id: '1', type: 'data-source', position: { x: 100, y: 100 } };
      canvas.addNode(node);
      
      expect(canvasData.nodes).toHaveLength(1);
      expect(canvasData.nodes[0]).toEqual(node);
      
      canvas.removeNode('1');
      expect(canvasData.nodes).toHaveLength(0);
      
      unsubscribe();
    });

    it('should add and remove edges', () => {
      let canvasData;
      const unsubscribe = canvas.subscribe(data => {
        canvasData = data;
      });
      
      const edge = { id: '1', source: 'node1', target: 'node2' };
      canvas.addEdge(edge);
      
      expect(canvasData.edges).toHaveLength(1);
      expect(canvasData.edges[0]).toEqual(edge);
      
      canvas.removeEdge('1');
      expect(canvasData.edges).toHaveLength(0);
      
      unsubscribe();
    });
  });

  describe('Selection Store', () => {
    it('should select and deselect nodes', () => {
      let selectionData;
      const unsubscribe = selection.subscribe(data => {
        selectionData = data;
      });
      
      selection.selectNode('node1');
      expect(selectionData.nodes).toContain('node1');
      
      selection.deselectNode('node1');
      expect(selectionData.nodes).not.toContain('node1');
      
      unsubscribe();
    });

    it('should select and deselect edges', () => {
      let selectionData;
      const unsubscribe = selection.subscribe(data => {
        selectionData = data;
      });
      
      selection.selectEdge('edge1');
      expect(selectionData.edges).toContain('edge1');
      
      selection.deselectEdge('edge1');
      expect(selectionData.edges).not.toContain('edge1');
      
      unsubscribe();
    });
  });
});