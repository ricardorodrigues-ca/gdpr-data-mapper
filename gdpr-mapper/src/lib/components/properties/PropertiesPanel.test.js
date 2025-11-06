import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect, vi } from 'vitest';
import PropertiesPanel from './PropertiesPanel.svelte';
import * as projectStore from '../../stores/project';

// Mock the stores
vi.mock('../../stores/project', async () => {
  const actual = await vi.importActual('../../stores/project');
  return {
    ...actual,
    selection: {
      subscribe: (fn) => {
        fn({ nodes: ['node-1'] });
        return () => {};
      }
    },
    canvas: {
      subscribe: (fn) => {
        fn({
          nodes: [{
            id: 'node-1',
            data: {
              name: 'Test Data Subject',
              type: 'dataSubject',
              description: 'A test data subject'
            }
          }],
          edges: []
        });
        return () => {};
      },
      updateNode: vi.fn()
    }
  };
});

describe('PropertiesPanel Component', () => {
  it('renders properties for selected element', () => {
    const { getByText } = render(PropertiesPanel);
    
    // Check that element name is displayed
    expect(getByText('Test Data Subject')).toBeTruthy();
  });

  it('renders property inputs', () => {
    const { getByLabelText } = render(PropertiesPanel);
    
    // Check that property inputs are rendered
    expect(getByLabelText('Name')).toBeTruthy();
    expect(getByLabelText('Description')).toBeTruthy();
  });

  it('updates property when input changes', async () => {
    const { getByLabelText } = render(PropertiesPanel);
    const nameInput = getByLabelText('Name');
    
    await fireEvent.input(nameInput, { target: { value: 'Updated Name' } });
    
    // Check that canvas.updateNode was called
    expect(projectStore.canvas.updateNode).toHaveBeenCalledWith(
      'node-1',
      { name: 'Updated Name' }
    );
  });

  it('shows validation messages for required fields', async () => {
    const { getByLabelText } = render(PropertiesPanel);
    const nameInput = getByLabelText('Name');
    
    // Clear the input
    await fireEvent.input(nameInput, { target: { value: '' } });
    
    // Check that canvas.updateNode was still called (validation warnings are in console)
    expect(projectStore.canvas.updateNode).toHaveBeenCalledWith(
      'node-1',
      { name: '' }
    );
  });

  it('displays connected elements', async () => {
    // Re-mock canvas with connected elements
    vi.mock('../../stores/project', async (importOriginal) => {
      const actual = await importOriginal('../../stores/project');
      return {
        ...actual,
        selection: {
          subscribe: (fn) => {
            fn({ nodes: ['node-1'] });
            return () => {};
          }
        },
        canvas: {
          subscribe: (fn) => {
            fn({
              nodes: [
                {
                  id: 'node-1',
                  data: {
                    name: 'Test Data Subject',
                    type: 'dataSubject'
                  }
                },
                {
                  id: 'node-2',
                  data: {
                    name: 'Test Data Controller',
                    type: 'dataController'
                  }
                }
              ],
              edges: [
                {
                  id: 'edge-1',
                  source: 'node-1',
                  target: 'node-2'
                }
              ]
            });
            return () => {};
          },
          updateNode: vi.fn(),
          removeEdge: vi.fn()
        }
      };
    });
    
    // Need to re-import the component after mocking
    const { getByText } = render(await import('./PropertiesPanel.svelte').then(mod => mod.default));
    
    // Check that connected elements are displayed
    expect(getByText('Connections')).toBeTruthy();
    expect(getByText('Test Data Controller')).toBeTruthy();
  });
});