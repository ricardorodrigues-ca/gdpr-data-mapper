# GDPR Data Mapper

A client-side web application for creating GDPR data mapping visualizations. This tool allows you to visually map data flows and relationships between data subjects, personal data, controllers, processors, and legal bases as required by the GDPR.

## Features

- Drag and drop GDPR elements onto a canvas
- Connect elements to show data flows
- Configure properties for each element with validation
- Save and load projects using browser storage
- Export maps as JSON, PDF, and image files
- Import projects from JSON files
- Undo/Redo functionality for editing actions
- Responsive design that works on different screen sizes
- Comprehensive test coverage for all components

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```

2. Navigate to the project directory:
   ```bash
   cd gdpr-mapper
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

### Development

To start the development server:

```bash
npm run dev
```

The application will be available at http://localhost:5173

### Building for Production

To create a production build:

```bash
npm run build
```

### Testing

To run tests:

```bash
npm run test
```

## Usage

1. **Creating Elements**: 
   - Drag GDPR elements from the left palette onto the canvas
   - Elements include Data Subjects, Personal Data, Controllers, Processors, and Legal Bases

2. **Connecting Elements**: 
   - Click and drag from one element to another to create connections
   - Connections represent data flows between elements

3. **Editing Properties**: 
   - Click on any element to select it
   - Edit properties in the right panel

4. **Saving Projects**: 
   - Click "Save" in the toolbar to save your project to browser storage
   - Projects are automatically loaded when you return to the application

5. **Exporting**: 
   - Click "Export" to download your project as JSON, PDF, or image files
   - JSON exports contain all project data for backup or sharing
   - PDF exports provide professional documentation
   - Image exports allow for easy sharing and inclusion in other documents

6. **Importing**:
   - Click "File" → "Import Project" to load a previously exported JSON file

7. **Undo/Redo**:
   - Use the Undo/Redo buttons in the toolbar to revert or reapply changes
   - History is maintained for all editing actions

## Project Structure

```
src/
├── App.svelte              # Main application component
├── lib/
│   ├── components/         # UI components
│   │   ├── Layout.svelte   # Main layout
│   │   ├── toolbar/        # Toolbar component
│   │   ├── palette/        # Element palette
│   │   ├── canvas/         # Canvas area
│   │   └── properties/     # Properties panel
│   ├── stores/             # Svelte stores for state management
│   ├── utils/              # Utility functions
│   └── constants/          # Application constants
└── main.js                 # Application entry point
```

## GDPR Elements

The application supports the following GDPR elements:

- **Data Subjects**: Individuals whose personal data is being processed
- **Personal Data**: Any information relating to a data subject
- **Data Categories**: Types of personal data
- **Data Controllers**: Entities that determine the purposes and means of processing
- **Data Processors**: Entities that process data on behalf of controllers
- **Legal Bases**: Justifications for processing personal data

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Commit your changes
5. Push to the branch
6. Create a pull request

## License

This project is licensed under the MIT License.