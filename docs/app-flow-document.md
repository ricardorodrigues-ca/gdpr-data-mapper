# App Flow Document
## GDPR Data Mapping Tool User Journey
1. Application Entry Points
1.1 First-Time User Flow

Landing → Welcome screen with brief tool introduction
Onboarding → Optional 3-step visual tutorial

What is GDPR data mapping?
How to use the tool
Available templates


Choice → Start from template or blank canvas
Workspace → Main editing interface

1.2 Returning User Flow

Landing → Auto-detect saved projects
Project Selection → List of recent projects or create new
Workspace → Load selected project or blank canvas

2. Main Workspace Interactions
2.1 Creating a Data Map

Select Element → Drag from element palette
Place on Canvas → Drop in desired location
Configure Properties → Fill in required fields in properties panel
Create Connections → Click and drag between nodes
Add Details → Label connections and add metadata
Validate → Run compliance check
Save → Store to local device

2.2 Using Templates

Browse Templates → View template gallery
Preview → See template structure and use case
Select → Load template to canvas
Customize → Modify nodes and connections
Save As New → Create project from template

3. Core User Actions
3.1 Node Operations

Add Node: Drag from palette → Drop on canvas
Edit Node: Click node → Modify in properties panel
Delete Node: Select node → Press Delete or click trash icon
Duplicate Node: Select node → Ctrl+D or duplicate button
Move Node: Click and drag to new position

3.2 Connection Operations

Create Connection: Click source node → Drag to target node
Edit Connection: Click connection → Edit properties
Delete Connection: Select connection → Delete
Reroute Connection: Drag connection midpoint

3.3 Canvas Navigation

Pan: Click and drag background or use middle mouse
Zoom: Scroll wheel or zoom controls
Fit to Screen: Double-click background or fit button
Select Multiple: Shift+click or drag selection box

4. Data Flow Patterns
4.1 Typical Mapping Flow

Define Data Sources → Add controller/processor nodes
Add Data Subjects → Identify who's data is processed
Map Data Categories → Specify types of data
Document Processing → Add processing activity nodes
Establish Legal Basis → Connect to legal basis nodes
Add Security Measures → Document protections
Define Retention → Set retention periods
Identify Transfers → Map any data sharing

5. Export Workflows
5.1 PDF Export

Initiate Export → Click Export button → Select PDF
Configure Options → Set page size, orientation
Preview → Review PDF layout
Download → Save to local device

5.2 ASCII Export

Initiate Export → Click Export button → Select ASCII
Preview → View ASCII representation
Copy/Download → Copy to clipboard or save as .txt

5.3 Mermaid Export

Initiate Export → Click Export button → Select Mermaid
Preview → View Mermaid syntax
Copy/Download → Copy code or save as .mmd

6. Educational Features
6.1 Tooltip System

Hover on Element Type → Show GDPR definition
Hover on Property Field → Show field explanation
Hover on Connection Type → Show relationship meaning

6.2 Validation Feedback

Real-time Hints → Show suggestions while building
Validation Report → Comprehensive compliance check
Fix Suggestions → Actionable improvement steps

7. File Management
7.1 Save Operations

Quick Save → Ctrl+S or Save button
Save As → Create new version
Auto-save → Every 2 minutes to browser storage

7.2 Load Operations

Open Project → File picker for .gdprmap files
Import Template → Load from template library
Recover Auto-save → Restore from browser storage

8. Error Handling
8.1 User Errors

Invalid Connection → Show reason and valid options
Missing Required Fields → Highlight and explain
Circular Dependencies → Warn and suggest fixes

8.2 System Errors

Storage Full → Suggest clearing old projects
Browser Incompatible → Show supported browsers
Export Failed → Provide alternative export method

9. State Management
9.1 Application States

Empty State → No projects, show welcome
Loading State → Project loading indicator
Editing State → Full workspace active
Validating State → Running compliance checks
Exporting State → Generating export files

9.2 Data Persistence

Browser Storage → IndexedDB for projects
Session Storage → Temporary undo/redo stack
File System → Save/load .gdprmap files
