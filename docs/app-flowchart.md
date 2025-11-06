# App Flowchart
## GDPR Data Mapping Tool
mermaidCopygraph TB
    Start[User Opens App] --> CheckStorage{Existing Projects?}
    
    CheckStorage -->|Yes| ShowProjects[Show Project List]
    CheckStorage -->|No| ShowWelcome[Show Welcome Screen]
    
    ShowWelcome --> Tutorial{Take Tutorial?}
    Tutorial -->|Yes| ShowTutorial[Interactive Tutorial]
    Tutorial -->|No| StartOptions
    ShowTutorial --> StartOptions
    
    ShowProjects --> ProjectAction{User Action}
    ProjectAction -->|Open| LoadProject[Load Selected Project]
    ProjectAction -->|New| StartOptions[Start Options]
    ProjectAction -->|Import| ImportFile[Import .gdprmap File]
    
    StartOptions --> TemplateChoice{Use Template?}
    TemplateChoice -->|Yes| SelectTemplate[Browse Templates]
    TemplateChoice -->|No| BlankCanvas[Create Blank Canvas]
    
    SelectTemplate --> LoadTemplate[Load Template]
    LoadTemplate --> MainWorkspace
    BlankCanvas --> MainWorkspace
    LoadProject --> MainWorkspace
    ImportFile --> MainWorkspace
    
    MainWorkspace[Main Workspace] --> UserActions{User Actions}
    
    UserActions -->|Add Node| DragDrop[Drag from Palette]
    DragDrop --> PlaceNode[Place on Canvas]
    PlaceNode --> ConfigureNode[Configure Properties]
    ConfigureNode --> MainWorkspace
    
    UserActions -->|Connect Nodes| DrawEdge[Click & Drag Connection]
    DrawEdge --> ConfigureEdge[Set Connection Properties]
    ConfigureEdge --> MainWorkspace
    
    UserActions -->|Edit| SelectElement[Select Node/Edge]
    SelectElement --> EditProperties[Modify Properties Panel]
    EditProperties --> MainWorkspace
    
    UserActions -->|Validate| RunValidation[Execute GDPR Checks]
    RunValidation --> ShowReport[Display Compliance Report]
    ShowReport --> FixIssues{Fix Issues?}
    FixIssues -->|Yes| MainWorkspace
    FixIssues -->|No| ContinueWork
    
    UserActions -->|Save| SaveOptions{Save Type}
    SaveOptions -->|Quick Save| SaveLocal[Save to Browser]
    SaveOptions -->|Export File| SaveFile[Download .gdprmap]
    SaveLocal --> ContinueWork
    SaveFile --> ContinueWork
    
    UserActions -->|Export| ExportMenu[Choose Format]
    ExportMenu --> FormatType{Export Format}
    FormatType -->|PDF| GeneratePDF[Create PDF Document]
    FormatType -->|ASCII| GenerateASCII[Create ASCII Art]
    FormatType -->|Mermaid| GenerateMermaid[Create Mermaid Code]
    
    GeneratePDF --> DownloadExport[Download File]
    GenerateASCII --> DisplayExport[Show in Modal]
    GenerateMermaid --> DisplayExport
    
    DisplayExport --> CopyOrSave{User Choice}
    CopyOrSave -->|Copy| CopyClipboard[Copy to Clipboard]
    CopyOrSave -->|Save| DownloadExport
    
    CopyClipboard --> ContinueWork
    DownloadExport --> ContinueWork
    
    ContinueWork[Continue Working] --> MainWorkspace
    
    UserActions -->|Help| ShowHelp[Display Tooltips/Guide]
    ShowHelp --> MainWorkspace
    
    UserActions -->|Exit| SavePrompt{Unsaved Changes?}
    SavePrompt -->|Yes| PromptSave[Prompt to Save]
    SavePrompt -->|No| EndSession[Close App]
    PromptSave -->|Save| SaveLocal
    PromptSave -->|Discard| EndSession
    
    EndSession[End Session]
Key Flow Descriptions

Entry Flow: Users either see existing projects or a welcome screen for first-time users
Project Creation: Three paths - blank canvas, template, or import existing file
Main Workspace Loop: Core editing cycle where users build their data maps
Validation Flow: Built-in GDPR compliance checking with actionable feedback
Export Flow: Multiple format options with preview capabilities
Save Flow: Auto-save to browser with manual file export option
Exit Flow: Ensures no data loss with save prompts

