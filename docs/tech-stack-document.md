# Tech Stack Document
## GDPR Data Mapping Tool
1. Core Framework
Svelte + SvelteKit

Version: Latest stable (4.x)
Rationale: Reactive, performant, small bundle size, excellent for SPAs

2. Development Environment
Aider + Deepseek V3/R1

Primary IDE: Aider
AI Model: Deepseek V3/R1
Version Control: Git

3. Build Tools
Vite

Bundler and dev server
Fast HMR (Hot Module Replacement)
Optimized production builds

4. Styling
Tailwind CSS

Utility-first CSS framework
Consistent design system
Minimal CSS footprint
Built-in purging for production

5. Drag-and-Drop Visualization
Svelvet

Svelte-native flow diagram library
Alternative: Custom implementation with native HTML5 DnD API
Features: Node creation, edge connections, zoom/pan

6. State Management
Svelte Stores

Built-in reactive stores
No external state library needed
Local and session storage integration

7. Data Persistence
Browser Storage APIs

IndexedDB: Primary storage for projects
LocalStorage: User preferences and settings
File System Access API: Save/load project files

8. Export Libraries
PDF Generation
jsPDF

Client-side PDF generation
Canvas/SVG to PDF conversion
No server dependency

ASCII Art Generation
Custom Implementation

Convert visual graph to ASCII representation
Box drawing characters (┌─┐│└┘)
Maintain spatial relationships

Mermaid Export
Native String Generation

Generate Mermaid syntax from graph data
No external library needed

9. Icons and Graphics
Lucide Icons

Svelte-compatible icon library
Tree-shakeable
Consistent design language

10. Validation and Compliance
Custom Validation Engine

Rule-based validation system
GDPR compliance checks
No external dependencies

11. Tooltips and Popovers
Floating UI

Positioning engine for tooltips
Lightweight and performant
Svelte integration available

12. Testing
Vitest

Unit testing framework
Vite-native
Fast execution

Playwright

E2E testing
Cross-browser testing
Local development only

13. Code Quality
ESLint

Code linting
Svelte plugin

Prettier

Code formatting
Svelte plugin

14. Type Safety
TypeScript

Optional but recommended
Better IDE support
Type checking for props and stores

15. Development Dependencies
jsonCopy{
  "devDependencies": {
    "@sveltejs/adapter-static": "latest",
    "@sveltejs/kit": "latest",
    "autoprefixer": "latest",
    "eslint": "latest",
    "eslint-plugin-svelte": "latest",
    "postcss": "latest",
    "prettier": "latest",
    "prettier-plugin-svelte": "latest",
    "svelte": "latest",
    "svelte-check": "latest",
    "tailwindcss": "latest",
    "vite": "latest",
    "vitest": "latest"
  }
}
16. Production Dependencies
jsonCopy{
  "dependencies": {
    "jspdf": "latest",
    "@floating-ui/dom": "latest",
    "lucide-svelte": "latest"
  }
}
17. Browser Requirements

Chrome 90+
Firefox 88+
Safari 14+
Edge 90+
HTML5 support required
JavaScript enabled

18. Performance Targets

Initial load: < 3 seconds
Time to interactive: < 2 seconds
Bundle size: < 500KB gzipped
Smooth 60fps interactions

19. Deployment
Static Hosting

Build to static files
No server requirements
Can run from file:// protocol
Options: Local file system, GitHub Pages, Netlify, Vercel

20. Architecture Decisions
Why Client-Side Only?

Privacy: GDPR data stays on user's machine
Simplicity: No backend to maintain
Cost: No hosting costs
Speed: No network latency

Why Svelte?

Small bundle size
No virtual DOM overhead
Built-in reactivity
Excellent DX with Aider
Strong TypeScript support

Why These Export Formats?

PDF: Professional documentation
ASCII: Universal compatibility
Mermaid: Developer-friendly, version control compatible
