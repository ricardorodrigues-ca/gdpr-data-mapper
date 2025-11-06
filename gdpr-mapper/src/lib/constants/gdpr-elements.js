/**
 * GDPR Elements Constants
 * 
 * Defines the structure and properties of all GDPR-related elements
 * that can be added to the canvas.
 */

// GDPR Element Types
export const GDPR_ELEMENT_TYPES = {
  // Data Entities
  DATA_SUBJECT: 'data_subject',
  PERSONAL_DATA: 'personal_data',
  DATA_CATEGORY: 'data_category',
  
  // Processing Entities
  DATA_CONTROLLER: 'data_controller',
  DATA_PROCESSOR: 'data_processor',
  
  // Legal Basis
  LEGAL_BASIS: 'legal_basis',
  
  // Processing Activities
  PROCESSING_ACTIVITY: 'processing_activity',
  PURPOSE: 'purpose'
};

// Element Categories for the Palette
export const GDPR_ELEMENT_CATEGORIES = [
  {
    id: 'data-entities',
    name: 'Data Entities',
    icon: 'Database',
    elements: [
      {
        id: 'data-subject',
        name: 'Data Subject',
        type: GDPR_ELEMENT_TYPES.DATA_SUBJECT,
        description: 'An identified or identifiable natural person',
        properties: [
          { id: 'name', label: 'Name', type: 'text', required: true },
          { id: 'description', label: 'Description', type: 'textarea' },
          { id: 'identifier', label: 'Identifier', type: 'text' }
        ]
      },
      {
        id: 'personal-data',
        name: 'Personal Data',
        type: GDPR_ELEMENT_TYPES.PERSONAL_DATA,
        description: 'Any information relating to an identified or identifiable natural person',
        properties: [
          { id: 'name', label: 'Name', type: 'text', required: true },
          { id: 'description', label: 'Description', type: 'textarea' },
          { id: 'data-category', label: 'Data Category', type: 'select' }
        ]
      },
      {
        id: 'data-category',
        name: 'Data Category',
        type: GDPR_ELEMENT_TYPES.DATA_CATEGORY,
        description: 'Category of personal data',
        properties: [
          { id: 'name', label: 'Name', type: 'text', required: true },
          { id: 'description', label: 'Description', type: 'textarea' },
          { id: 'sensitivity', label: 'Sensitivity Level', type: 'select', options: ['Low', 'Medium', 'High'] }
        ]
      }
    ]
  },
  {
    id: 'processing-entities',
    name: 'Processing Entities',
    icon: 'Settings',
    elements: [
      {
        id: 'data-controller',
        name: 'Data Controller',
        type: GDPR_ELEMENT_TYPES.DATA_CONTROLLER,
        description: 'The natural or legal person which determines the purposes and means of processing',
        properties: [
          { id: 'name', label: 'Organization Name', type: 'text', required: true },
          { id: 'contact', label: 'Contact Information', type: 'text' },
          { id: 'representative', label: 'Representative', type: 'text' },
          { id: 'dpo', label: 'Data Protection Officer', type: 'text' }
        ]
      },
      {
        id: 'data-processor',
        name: 'Data Processor',
        type: GDPR_ELEMENT_TYPES.DATA_PROCESSOR,
        description: 'A natural or legal person which processes personal data on behalf of the controller',
        properties: [
          { id: 'name', label: 'Organization Name', type: 'text', required: true },
          { id: 'contact', label: 'Contact Information', type: 'text' },
          { id: 'representative', label: 'Representative', type: 'text' },
          { id: 'sub-processors', label: 'Sub-processors', type: 'textarea' }
        ]
      }
    ]
  },
  {
    id: 'legal-basis',
    name: 'Legal Basis',
    icon: 'Scale',
    elements: [
      {
        id: 'consent',
        name: 'Consent',
        type: GDPR_ELEMENT_TYPES.LEGAL_BASIS,
        description: 'Data subject has given consent to the processing of his or her personal data',
        properties: [
          { id: 'name', label: 'Name', type: 'text', value: 'Consent' },
          { id: 'description', label: 'Description', type: 'textarea' },
          { id: 'withdrawal', label: 'Withdrawal Process', type: 'textarea' }
        ]
      },
      {
        id: 'contract',
        name: 'Contract',
        type: GDPR_ELEMENT_TYPES.LEGAL_BASIS,
        description: 'Processing is necessary for the performance of a contract',
        properties: [
          { id: 'name', label: 'Name', type: 'text', value: 'Contract' },
          { id: 'description', label: 'Description', type: 'textarea' },
          { id: 'contract-ref', label: 'Contract Reference', type: 'text' }
        ]
      },
      {
        id: 'legal-obligation',
        name: 'Legal Obligation',
        type: GDPR_ELEMENT_TYPES.LEGAL_BASIS,
        description: 'Processing is necessary for compliance with a legal obligation',
        properties: [
          { id: 'name', label: 'Name', type: 'text', value: 'Legal Obligation' },
          { id: 'description', label: 'Description', type: 'textarea' },
          { id: 'law', label: 'Applicable Law', type: 'text' }
        ]
      },
      {
        id: 'vital-interest',
        name: 'Vital Interest',
        type: GDPR_ELEMENT_TYPES.LEGAL_BASIS,
        description: 'Processing is necessary to protect the vital interests of the data subject',
        properties: [
          { id: 'name', label: 'Name', type: 'text', value: 'Vital Interest' },
          { id: 'description', label: 'Description', type: 'textarea' },
          { id: 'justification', label: 'Justification', type: 'textarea' }
        ]
      },
      {
        id: 'public-task',
        name: 'Public Task',
        type: GDPR_ELEMENT_TYPES.LEGAL_BASIS,
        description: 'Processing is necessary for the performance of a task carried out in the public interest',
        properties: [
          { id: 'name', label: 'Name', type: 'text', value: 'Public Task' },
          { id: 'description', label: 'Description', type: 'textarea' },
          { id: 'task-description', label: 'Task Description', type: 'textarea' }
        ]
      },
      {
        id: 'legitimate-interest',
        name: 'Legitimate Interest',
        type: GDPR_ELEMENT_TYPES.LEGAL_BASIS,
        description: 'Processing is necessary for the purposes of legitimate interests',
        properties: [
          { id: 'name', label: 'Name', type: 'text', value: 'Legitimate Interest' },
          { id: 'description', label: 'Description', type: 'textarea' },
          { id: 'interest-description', label: 'Interest Description', type: 'textarea' },
          { id: 'balancing-test', label: 'Balancing Test', type: 'textarea' }
        ]
      }
    ]
  }
];

// Default properties for all elements
export const DEFAULT_ELEMENT_PROPERTIES = {
  name: '',
  description: '',
  createdAt: new Date().toISOString(),
  lastModified: new Date().toISOString()
};