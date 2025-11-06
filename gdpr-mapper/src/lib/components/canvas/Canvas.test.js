import { render, fireEvent } from '@testing-library/svelte';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import Canvas from './Canvas.svelte';
import { canvas, selection } from '../../stores/project';

describe('Canvas Component', () => {
  beforeEach(() => {
    // Reset stores before each test
    canvas.reset();
    selection.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render the canvas component', () => {
    const { getByLabelText } = render(Canvas);
    expect(getByLabelText('GDPR Data Mapping Canvas')).toBeInTheDocument();
  });

  it('should handle node drop events', async () => {
    const { container } = render(Canvas);
    
    // Create a mock drop event
    const dropEvent = new Event('drop');
    dropEvent.dataTransfer = {
      getData: vi.fn().mockReturnValue(JSON.stringify({
        id: 'data-subject',
        name: 'Data Subject',
        type: 'data_subject'
      }))
    };
    dropEvent.preventDefault = vi.fn();
    dropEvent.clientX = 300;
    dropEvent.clientY = 200;
    
    // Get the canvas container and trigger drop
    const canvasContainer = container.querySelector('.w-full.h-full');
    await fireEvent.drop(canvasContainer, dropEvent);
    
    // Verify the event was handled
    expect(dropEvent.preventDefault).toHaveBeenCalled();
    expect(dropEvent.dataTransfer.getData).toHaveBeenCalledWith('text/plain');
  });

  it('should handle drag over events', async () => {
    const { container } = render(Canvas);
    
    // Create a mock drag over event
    const dragOverEvent = new Event('dragover');
    dragOverEvent.preventDefault = vi.fn();
    
    // Get the canvas container and trigger drag over
    const canvasContainer = container.querySelector('.w-full.h-full');
    await fireEvent.dragOver(canvasContainer, dragOverEvent);
    
    // Verify the event was handled
    expect(dragOverEvent.preventDefault).toHaveBeenCalled();
  });

  it('should handle node click events', async () => {
    // Add a test node to the canvas
    const testNode = {
      id: 'test-node-1',
      position: { x: 100, y: 100 },
      data: { 
        id: 'data-subject',
        name: 'Test Subject',
        type: 'data_subject'
      },
      width: 150,
      height: 80,
      backgroundColor: '#dbeafe',
      borderColor: '#3b82f6'
    };
    
    canvas.addNode(testNode);
    
    const { getByText } = render(Canvas);
    
    // Wait for the node to be rendered
    const nodeElement = await getByText('Test Subject');
    
    // Click the node
    await fireEvent.click(nodeElement);
    
    // Verify selection was updated
    let selectedNodes = [];
    const unsubscribe = selection.subscribe(currentSelection => {
      selectedNodes = currentSelection.nodes;
    });
    
    // Check that the node was selected
    expect(selectedNodes).toContain('test-node-1');
    
    unsubscribe();
  });
});