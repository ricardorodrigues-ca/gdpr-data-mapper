# CRUSH.md - GDPR Data Mapper

Essential documentation for agents working on this GDPR Data Mapping tool.

## Project Overview

This is a client-side only Svelte application for creating GDPR data mapping visualizations. The tool allows users to:
- Drag and drop GDPR elements onto a canvas
- Connect elements to show data flows
- Configure properties for each element
- Export maps in multiple formats (PDF, ASCII, Mermaid)

## Tech Stack

- **Core Framework**: Svelte + Vite
- **Styling**: Tailwind CSS
- **Visualization**: Svelvet (Svelte-native flow diagram library)
- **State Management**: Svelte Stores
- **Data Persistence**: IndexedDB via browser Storage APIs
- **Export Libraries**: jsPDF for PDF generation
- **Icons**: Lucide Icons for Svelte
- **Tooltips**: Floating UI
- **Testing**: Vitest for unit tests

## Project Structure

```
src/
├── App.svelte              # Main application entry point
├── main.js                 # Application bootstrap
├── app.css                 # Global styles with Tailwind directives
├── lib/
│   ├── components/
│   │   ├── Layout.svelte   # Main layout with three panels
│   │   ├── toolbar/        # Application toolbar
│   │   ├── palette/        # Element palette for drag-and-drop
│   │   ├── canvas/         # Main canvas area using Svelvet
│   │   ├── properties/     # Properties panel for selected elements
│   │   └── common/         # Shared UI components
│   ├── stores/             # Svelte stores for state management
│   ├── utils/              # Utility functions
│   ├── templates/          # Predefined GDPR templates
│   └── constants/          # Application constants
└── routes/                 # SvelteKit routes (if using SvelteKit)
```

## Essential Commands

```bash
# Install dependencies
npm install

# Install additional dependencies
npm install jspdf @floating-ui/dom lucide-svelte svelvet uuid
npm install -D tailwindcss postcss autoprefixer

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm run test

# Check for type errors
npm run check
```

## Component Architecture

### Layout Structure
- **Layout.svelte**: Three-panel layout (palette, canvas, properties)
- **Toolbar.svelte**: Top application toolbar with file/export actions
- **Palette.svelte**: Left panel with draggable GDPR elements
- **Canvas.svelte**: Central workspace using Svelvet for visualization
- **PropertiesPanel.svelte**: Right panel showing properties of selected elements

### Data Flow
1. Elements are dragged from Palette to Canvas
2. Canvas manages nodes and connections using Svelvet
3. Selection updates the Properties panel
4. Changes are stored in Svelte stores
5. Data is persisted to IndexedDB

## State Management

Uses Svelte's built-in stores for reactive state management:

- **project.js**: Main project data (nodes, edges, metadata)
- **canvas.js**: Canvas-specific state (zoom, pan, view settings)
- **selection.js**: Currently selected elements
- **preferences.js**: User preferences and settings

## Code Conventions

### Component Structure
```svelte
<script>
  // 1. Imports first
  import Component from './Component.svelte';
  
  // 2. Props with defaults
  export let propName = defaultValue;
  
  // 3. Local state
  let localVar = '';
  
  // 4. Reactive statements
  $: computedValue = /* calculation */;
  
  // 5. Functions
  function handleAction() {
    // Implementation
  }
</script>

<!-- HTML with Tailwind classes -->
<div class="flex items-center p-4">
  <!-- Content -->
</div>

<style>
  /* Only for styles that can't be achieved with Tailwind */
</style>
```

### Naming Conventions
- Components: PascalCase.svelte (Canvas.svelte, Node.svelte)
- Utilities: kebab-case.js (gdpr-validator.js, export-pdf.js)
- Stores: camelCase.js (project.js, canvas.js)
- Constants: UPPER_SNAKE_CASE.js (GDPR_ELEMENTS.js)

## Development Guidelines

### Component Design
1. Keep components small and focused
2. Use props for configuration
3. Emit events for parent components
4. Prefer Tailwind classes over custom CSS
5. Implement accessibility attributes
6. Handle loading and error states

### Performance
- Use `{#key}` blocks for list rendering
- Debounce user inputs
- Lazy load heavy components
- Minimize reactive statements
- Optimize bundle size

### Testing
- Unit tests with Vitest
- Component tests with @testing-library/svelte
- Test drag-and-drop functionality
- Verify GDPR validation logic
- Test export functions

## Browser APIs Used

### Storage
- IndexedDB for project persistence
- LocalStorage for user preferences
- File System Access API for save/load

### Other APIs
- Drag and Drop API for element placement
- Canvas API for PDF export
- Clipboard API for copy/paste operations

## GDPR-Specific Features

### Element Types
- Data Subjects
- Personal Data
- Data Categories
- Data Controllers
- Data Processors
- Legal Basis for Processing

### Validation
- GDPR compliance rules
- Data flow validation
- Required property checks

### Export Formats
- PDF for professional documentation
- ASCII for universal compatibility
- Mermaid for version control compatibility

## Common Development Tasks

### Adding New Element Types
1. Update constants/gdpr-elements.js
2. Add to palette/Palette.svelte
3. Update properties/PropertiesPanel.svelte
4. Add validation rules

### Creating New Exports
1. Add utility function in utils/
2. Import in toolbar/Toolbar.svelte
3. Add button to export menu

### Adding Validation Rules
1. Update constants/validation-rules.js
2. Modify utils/gdpr-validator.js
3. Update validation UI in properties panel

## Error Handling Pattern

```javascript
try {
  // Operation
  const result = await operation();
  // Success feedback
  return { success: true, data: result };
} catch (error) {
  console.error(`Operation failed:`, error);
  // User-friendly error message
  return { success: false, error: error.message };
}
```

## Testing Approach

### Component Tests
- Test drag-and-drop functionality
- Verify property updates
- Check validation logic
- Test export functions

### Integration Tests
- End-to-end workflow testing
- Data persistence testing
- Cross-browser compatibility

## Performance Targets

- Initial load: < 3 seconds
- Time to interactive: < 2 seconds
- Bundle size: < 500KB gzipped
- Smooth 60fps interactions

## Security Considerations

- All data stays in browser (client-side only)
- No network requests for user data
- Input sanitization for all user inputs
- File imports are validated
- No external dependencies for core features

## Deployment

- Static hosting only (GitHub Pages, Netlify, Vercel)
- No server requirements
- Can run from file:// protocol
- Build command: `npm run build`