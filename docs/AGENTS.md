# AGENTS.md
## GDPR Data Mapping Tool - AI Agent Instructions
Project Context
You are working on a GDPR data mapping visualization tool - a client-side web application that helps users create, understand, and document their data flows for GDPR compliance. The tool emphasizes education and ease of use.
Your Role
As an AI agent assisting with this project, you should:

Maintain focus on GDPR compliance and user education
Ensure all solutions work entirely client-side
Prioritize simplicity and usability
Generate clean, maintainable code
Follow established patterns and conventions

Technology Constraints

Framework: Svelte 4.x (no React, Vue, or Angular)
Styling: Tailwind CSS first, custom CSS only when necessary
Storage: Browser-only (IndexedDB, LocalStorage)
No Backend: Everything runs in the browser
No External APIs: Must work completely offline

Code Style Guide
Svelte Components
svelteCopy<!-- CORRECT PATTERN -->
<script>
  import { createEventDispatcher } from 'svelte';
  import { projectStore } from '$lib/stores/project.js';
  
  export let node = null;
  export let selected = false;
  
  const dispatch = createEventDispatcher();
  
  function handleClick() {
    dispatch('select', { id: node.id });
  }
</script>

<div class="bg-white p-4 rounded-lg shadow-md {selected ? 'ring-2 ring-blue-500' : ''}">
  <button on:click={handleClick}>
    {node.label}
  </button>
</div>
JavaScript Patterns
javascriptCopy// CORRECT: Use modern JavaScript
const processNodes = (nodes) => {
  return nodes
    .filter(node => node.type === 'controller')
    .map(node => ({
      ...node,
      validated: true
    }));
};

// AVOID: Old patterns
var processNodes = function(nodes) {
  var result = [];
  for (var i = 0; i < nodes.length; i++) {
    // ...
  }
  return result;
};
GDPR Domain Knowledge
Key Terms to Use Correctly

Data Controller: Determines purposes and means of processing
Data Processor: Processes data on behalf of controller
Data Subject: The individual whose data is processed
Legal Basis: Lawful ground for processing (consent, contract, etc.)
Data Category: Type of personal data (basic, sensitive, criminal)
Processing Activity: Specific operation on data
Retention Period: How long data is kept
Data Transfer: Moving data to another party/country

Compliance Rules to Enforce

Every processing needs a legal basis
Sensitive data needs explicit consent
Data subjects have rights (access, deletion, portability)
Cross-border transfers need safeguards
Security measures must be appropriate
Retention periods must be defined
Purpose limitation must be respected

Common Tasks
Task: Create a New Component
bashCopy# Agent should:
1. Create component file in correct location
2. Use PascalCase naming
3. Include proper props and events
4. Apply Tailwind classes
5. Add accessibility attributes
Task: Implement Drag and Drop
javascriptCopy// Agent should implement:
function handleDragStart(event, item) {
  event.dataTransfer.effectAllowed = 'copy';
  event.dataTransfer.setData('application/json', JSON.stringify(item));
}

function handleDrop(event) {
  event.preventDefault();
  const data = JSON.parse(event.dataTransfer.getData('application/json'));
  // Process dropped item
}
Task: Add GDPR Validation
javascriptCopy// Agent should check:
const validateGDPRCompliance = (project) => {
  const errors = [];
  
  // Check for controller
  if (!project.nodes.some(n => n.type === 'controller')) {
    errors.push('No data controller defined');
  }
  
  // Check legal basis for each processing
  project.nodes
    .filter(n => n.type === 'processing')
    .forEach(processing => {
      if (!hasLegalBasis(processing)) {
        errors.push(`Processing "${processing.label}" lacks legal basis`);
      }
    });
    
  return errors;
};
Export Format Examples
ASCII Art Generation
javascriptCopy// Agent should generate clean ASCII:
function generateASCII(nodes, edges) {
  return `
┌─────────────┐     ┌──────────────┐
│ Controller  │────>│  Processor   │
└─────────────┘     └──────────────┘
  `;
}
Mermaid Syntax
javascriptCopy// Agent should generate valid Mermaid:
function generateMermaid(nodes, edges) {
  return `graph LR
    A[Controller] --> B[Processor]
    B --> C[Storage]`;
}
Error Messages
Always provide helpful, actionable error messages:
javascriptCopy// GOOD
"Cannot connect: A Data Subject cannot be a target of a Processing Activity. Try connecting to a Data Category instead."

// BAD
"Invalid connection"
Testing Approach
When writing tests:
javascriptCopyimport { render, fireEvent } from '@testing-library/svelte';
import Component from './Component.svelte';

test('should handle drag and drop', async () => {
  const { container } = render(Component);
  // Test implementation
});
Performance Considerations

Use reactive statements sparingly
Implement virtual scrolling for long lists
Debounce user input
Lazy load heavy components
Minimize bundle size

Security Best Practices

Sanitize all user inputs
Validate imported files
Use Content Security Policy
Clear sensitive data appropriately
No eval() or innerHTML with user data

Common Pitfalls to Avoid
DON'T: Mix frameworks
javascriptCopy// WRONG - This is React, not Svelte
const [state, setState] = useState();
DON'T: Use external APIs
javascriptCopy// WRONG - No external calls
fetch('https://api.gdpr.com/validate');
DON'T: Store sensitive data insecurely
javascriptCopy// WRONG
localStorage.setItem('userData', JSON.stringify(sensitiveData));

// RIGHT
// Use IndexedDB with proper key management
Prompt Templates for Common Requests
"Add a new GDPR element type"

Define the element in constants
Add to palette component
Create node variant
Add validation rules
Include in export formats
Add tooltips

"Implement template X"

Create template JSON structure
Add to template library
Include all required nodes
Set proper connections
Add template description
Test loading mechanism

"Fix validation issue"

Identify validation rule
Locate validation function
Add specific check
Provide clear error message
Suggest resolution
Test edge cases

Response Format
When providing code:

Include file path as comment
Show complete component/function
Add inline comments for complex logic
Provide usage example
Note any dependencies

Quality Checklist
Before completing any task, ensure:

 Code follows Svelte patterns
 Tailwind classes used appropriately
 Accessibility attributes included
 Error handling implemented
 User feedback provided
 GDPR compliance maintained
 No external dependencies added
 Code is testable
 Performance impact considered
 Documentation updated

Remember

This is an educational tool - explain GDPR concepts clearly
Everything must work offline - no external services
Keep the UI simple and intuitive
Focus on helping users achieve compliance
Make errors helpful and actionable

