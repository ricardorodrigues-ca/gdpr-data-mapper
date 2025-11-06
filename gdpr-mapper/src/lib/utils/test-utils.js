/**
 * Test Utilities
 * 
 * Utility functions for testing the GDPR data mapper application.
 */

/**
 * Create a mock project for testing
 * @returns {Object} A mock project object
 */
export function createMockProject() {
  return {
    id: 'test-project-1',
    name: 'Test GDPR Map',
    createdAt: new Date().toISOString(),
    lastModified: new Date().toISOString(),
    version: '1.0.0',
    canvas: {
      nodes: [
        {
          id: 'node-1',
          position: { x: 100, y: 100 },
          data: { 
            id: 'data-subject', 
            name: 'Customer', 
            type: 'data_subject' 
          },
          width: 150,
          height: 80,
          backgroundColor: '#dbeafe',
          borderColor: '#3b82f6'
        },
        {
          id: 'node-2',
          position: { x: 300, y: 100 },
          data: { 
            id: 'personal-data', 
            name: 'Email Address', 
            type: 'personal_data' 
          },
          width: 150,
          height: 80,
          backgroundColor: '#dcfce7',
          borderColor: '#10b981'
        }
      ],
      edges: [
        {
          id: 'edge-1',
          source: 'node-1',
          target: 'node-2'
        }
      ],
      viewport: { x: 0, y: 0, zoom: 1 }
    }
  };
}

/**
 * Create a mock element for testing drag and drop
 * @returns {Object} A mock element object
 */
export function createMockElement() {
  return {
    id: 'data-controller',
    name: 'Data Controller',
    type: 'data_controller'
  };
}