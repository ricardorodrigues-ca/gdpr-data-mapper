# Project Rules for Aider
## GDPR Data Mapping Tool
1. Development Environment Setup
bashCopy# Initialize project
npm create vite@latest gdpr-mapper -- --template svelte
cd gdpr-mapper
npm install

# Install dependencies
npm install -D tailwindcss postcss autoprefixer
npm install jspdf @floating-ui/dom lucide-svelte
npx tailwindcss init -p

# Configure Aider
aider --model deepseek/deepseek-chat --no-auto-commits
2. Aider-Specific Commands
bashCopy# Add all project files to Aider context
/add src/**/*.svelte src/**/*.js src/**/*.css

# Set Deepseek model
/model deepseek/deepseek-chat

# Create focused sessions
/chat-mode code  # For implementation
/chat-mode ask   # For questions
3. File Organization Rules
Always create files in this order:

Constants and configurations first
Utility functions and helpers
Store definitions
Base components
Complex components
Routes/pages

File naming conventions:

Components: PascalCase.svelte
Utilities: kebab-case.js
Stores: camelCase.js
Types: PascalCase.ts (if using TypeScript)

4. Code Generation Rules
When creating Svelte components:
svelteCopy<!-- Always include this structure -->
<script>
  // Imports first
  import { /* stores */ } from '$lib/stores';
  import { /* utils */ } from '$lib/utils';
  
  // Props with defaults
  export let propName = defaultValue;
  
  // Local state
  let localVar = '';
  
  // Reactive statements
  $: computedValue = /* calculation */;
  
  // Functions
  function handleAction() {
    // Implementation
  }
  
  // Lifecycle if needed
  import { onMount, onDestroy } from 'svelte';
</script>

<!-- HTML with proper Tailwind classes -->
<div class="component-wrapper">
  <!-- Content -->
</div>

<!-- Scoped styles only when Tailwind insufficient -->
<style>
  /* Custom styles */
</style>
5. Implementation Order
Follow this sequence when implementing features:
Phase 1: Foundation

Set up Tailwind configuration
Create basic layout structure
Implement storage utilities
Set up core stores

Phase 2: Core Components

Create Canvas component
Implement Node component
Add Edge component
Build Palette component

Phase 3: Drag and Drop

Implement palette drag start
Add canvas drop zones
Create node connections
Handle element selection

Phase 4: Properties Panel

Create properties panel layout
Add property fields
Implement validation
Connect to stores

Phase 5: GDPR Features

Add GDPR element types
Create tooltip system
Implement validation rules
Add compliance checking

Phase 6: Templates

Create template structure
Build template selector
Implement template loading
Add template customization

Phase 7: Export Functions

Implement PDF export
Create ASCII generator
Add Mermaid export
Build export UI

Phase 8: Polish

Add loading states
Implement error handling
Create help system
Optimize performance

6. Testing with Aider
bashCopy# Ask Aider to create tests
"Create a test for the Canvas component drag and drop functionality"

# Run tests
npm run test

# Check implementation
"Verify that the Node component properly handles all GDPR element types"
7. Common Aider Prompts
Component Creation:
CopyCreate a Svelte component called [ComponentName] that:
- Accepts props: [list props]
- Emits events: [list events]
- Uses Tailwind for styling
- Includes proper TypeScript types (if applicable)
Store Creation:
CopyCreate a Svelte store for [feature] that:
- Manages state for [list state properties]
- Provides methods for [list operations]
- Persists to IndexedDB
- Includes error handling
Utility Function:
CopyCreate a utility function that:
- Takes [input parameters]
- Returns [output format]
- Handles edge cases: [list cases]
- Includes JSDoc comments
8. Error Handling Pattern
Always implement error handling:
javascriptCopytry {
  // Operation
  const result = await operation();
  // Success feedback
  return { success: true, data: result };
} catch (error) {
  console.error(`Operation failed:`, error);
  // User-friendly error message
  return { success: false, error: error.message };
}
9. Performance Guidelines
For Aider implementations:

Use {#key} blocks for list rendering
Implement virtual scrolling for large lists
Debounce user inputs
Lazy load heavy components
Minimize reactive statements

10. Git Workflow with Aider
bashCopy# Before starting new feature
git checkout -b feature/component-name

# After Aider creates code
git add -p  # Review changes
git commit -m "feat: implement [feature]"

# If changes need adjustment
/undo  # In Aider
# Or
git reset --soft HEAD^
11. Debugging with Aider
bashCopy# Show current context
/ls

# Add error file to context
/add [error-file]

# Ask for debugging help
"Debug: [describe issue]. The error occurs in [file] at [line]"

# Request console logging
"Add console.log statements to debug [specific flow]"
12. Documentation with Aider
Ask Aider to:

Add JSDoc comments to functions
Create README sections
Generate component documentation
Write inline comments for complex logic

13. Refactoring Rules
When refactoring with Aider:

Start with small, isolated changes
Ensure tests pass after each change
Keep backward compatibility
Update documentation
Commit frequently

14. Browser API Usage
For browser-specific features:
javascriptCopy// Always check for API availability
if ('storage' in navigator && 'estimate' in navigator.storage) {
  // Use API
} else {
  // Fallback
}
15. Validation Implementation
javascriptCopy// Validation should return consistent format
{
  valid: boolean,
  errors: Array<{field: string, message: string}>,
  warnings: Array<{field: string, message: string}>
}
Important Reminders for Aider Sessions

Never use external APIs - Everything must work offline
Always use Tailwind first - Custom CSS only when necessary
Keep components small - Single responsibility principle
Test as you go - Don't accumulate technical debt
Comment complex logic - Future you will thank you
Use TypeScript if comfortable - But not required
Optimize for desktop - Mobile is not a priority
Keep bundle small - Monitor size with npm run build

Deepseek-Specific Optimizations

Provide clear context - Deepseek works best with explicit requirements
Break complex tasks - Smaller prompts yield better results
Include examples - Show desired output format
Iterate on responses - Refine if first attempt isn't perfect
Use chain-of-thought - Ask for reasoning before implementation
