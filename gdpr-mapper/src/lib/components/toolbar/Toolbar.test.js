import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import { get } from 'svelte/store';
import Toolbar from './Toolbar.svelte';
import * as projectStore from '../../stores/project';
import * as fileOperations from '../../utils/fileOperations';

// Mock the stores
vi.mock('../../stores/project', async () => {
  const actual = await vi.importActual('../../stores/project');
  return {
    ...actual,
    project: {
      ...actual.project,
      subscribe: (fn) => {
        fn({ name: 'Test Project' });
        return () => {};
      },
      set: vi.fn(),
      update: vi.fn(),
      undo: vi.fn(),
      redo: vi.fn(),
      canUndo: { subscribe: (fn) => { fn(false); return () => {}; } },
      canRedo: { subscribe: (fn) => { fn(false); return () => {}; } }
    },
    canvas: {
      subscribe: (fn) => {
        fn({ nodes: [], edges: [] });
        return () => {};
      }
    }
  };
});

// Mock file operations
vi.mock('../../utils/fileOperations', () => ({
  saveProjectToFile: vi.fn(),
  loadProjectFromFile: vi.fn(),
  importProjectFromFile: vi.fn()
}));

describe('Toolbar Component', () => {
  it('renders toolbar buttons', () => {
    const { getByText } = render(Toolbar);
    
    // Check that main buttons are rendered
    expect(getByText('New')).toBeTruthy();
    expect(getByText('Save')).toBeTruthy();
    expect(getByText('Undo')).toBeTruthy();
    expect(getByText('Redo')).toBeTruthy();
    expect(getByText('File')).toBeTruthy();
    expect(getByText('Export')).toBeTruthy();
  });

  it('calls project.create when New button is clicked', async () => {
    const { getByText } = render(Toolbar);
    const newButton = getByText('New');
    
    // Mock confirm to return true
    const originalConfirm = window.confirm;
    window.confirm = vi.fn(() => true);
    
    await fireEvent.click(newButton);
    
    // Restore original confirm
    window.confirm = originalConfirm;
    
    // Check that project.create was called
    expect(projectStore.project.create).toHaveBeenCalled();
  });

  it('calls project.save when Save button is clicked', async () => {
    const { getByText } = render(Toolbar);
    const saveButton = getByText('Save');
    
    // Mock alert to prevent it from showing
    const originalAlert = window.alert;
    window.alert = vi.fn();
    
    await fireEvent.click(saveButton);
    
    // Restore original alert
    window.alert = originalAlert;
  });

  it('calls undo when Undo button is clicked', async () => {
    const { getByText } = render(Toolbar);
    const undoButton = getByText('Undo');
    
    await fireEvent.click(undoButton);
    
    // Check that project.undo was called
    expect(projectStore.project.undo).toHaveBeenCalled();
  });

  it('calls redo when Redo button is clicked', async () => {
    const { getByText } = render(Toolbar);
    const redoButton = getByText('Redo');
    
    await fireEvent.click(redoButton);
    
    // Check that project.redo was called
    expect(projectStore.project.redo).toHaveBeenCalled();
  });

  it('opens file dropdown when File button is clicked', async () => {
    const { getByText } = render(Toolbar);
    const fileButton = getByText('File');
    
    await fireEvent.click(fileButton);
    
    // Check that dropdown is visible
    const dropdown = document.getElementById('file-dropdown');
    expect(dropdown).toBeTruthy();
    expect(dropdown.classList.contains('hidden')).toBe(false);
  });

  it('opens export dropdown when Export button is clicked', async () => {
    const { getByText } = render(Toolbar);
    const exportButton = getByText('Export');
    
    await fireEvent.click(exportButton);
    
    // Check that dropdown is visible
    const dropdown = document.getElementById('export-dropdown');
    expect(dropdown).toBeTruthy();
    expect(dropdown.classList.contains('hidden')).toBe(false);
  });
});