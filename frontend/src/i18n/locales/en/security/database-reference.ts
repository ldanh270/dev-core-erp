import type { SecurityDatabaseReferenceDictionary } from "../../vi/security/database-reference"

/** English dictionary for system database reference and ERD viewer. */
export const enSecurityDatabaseReference: SecurityDatabaseReferenceDictionary = {
  page: {
    title: "Database Schema Reference",
    description:
      "Browse database schema tables and interactive Entity-Relationship Diagrams (ERD).",
    searchPlaceholder: "Search table names, columns, descriptions...",
    emptyTitle: "No tables found",
    emptyDescription: "Try another keyword or clear the module filter.",
  },
  header: {
    tabs: {
      tables: "Tables",
      diagram: "ERD Diagram",
    },
    metrics: {
      tables: "Tables",
      columns: "Columns",
      relations: "Relations",
      enums: "Enums",
    },
    backToErp: "Back to ERP",
  },
  modules: {
    all: "All",
    hrm: "HRM",
    attendance: "Attendance",
    payroll: "Payroll",
    project: "Projects",
    recruitment: "Recruitment",
    security: "Security",
    system: "System",
  },
  table: {
    headers: {
      model: "Model / Table",
      module: "Module",
      columnsCount: "Columns",
      indexesCount: "Indexes",
      description: "Business Description",
      relations: "Relations",
    },
    detailButton: "Details",
    viewDetailAriaLabel: "View details for table {{name}}",
    moreRelationsTitle: "View {{count}} more relations in table details",
    moreRelationsAriaLabel: "View {{count}} more relations",
  },
  erd: {
    sectionAriaLabel: "Database entity-relationship diagram",
    emptyFilter: "No tables match the current filter.",
    controls: {
      moduleLabel: "Module",
      allModules: "All modules",
      tableCount: "{{count}} tables",
      crossModuleLabel: "Cross-module FKs",
      crossModuleAriaLabel: "Show cross-module foreign keys",
      zoomOutAriaLabel: "Zoom out diagram",
      zoomInAriaLabel: "Zoom in diagram",
      fitScreen: "Fit to screen",
      resetLayout: "Reset layout",
      fullscreen: "Fullscreen",
      exitFullscreen: "Exit fullscreen",
      enterFullscreenAriaLabel: "Enter fullscreen",
      exitFullscreenAriaLabel: "Exit fullscreen",
    },
    legend: {
      externalTable: "External module table",
      crossModuleFk: "Cross-module FK",
      shortcuts:
        "Drag tables to arrange · Drag canvas to pan · Shift + scroll horizontally · Ctrl + scroll to zoom · F for fullscreen",
    },
    node: {
      primaryBadge: "Primary",
      columnCount: "{{count}} cols",
    },
  },
  sheet: {
    modelMapping: "Model: {{model}} · Database table: {{dbTable}}",
    actions: {
      viewOnErd: "View on ERD",
      copyMetadata: "Copy metadata",
      copied: "Copied",
    },
    metrics: {
      columns: "Columns",
      indexes: "Indexes",
      outgoingRelations: "Outgoing FKs",
      incomingRelations: "Referenced By",
    },
    columns: {
      title: "Columns",
      subtitle: "{{count}} fields from generated schema",
      headers: {
        name: "Column Name",
        type: "Data Type",
        constraints: "Constraints / Default",
        referencedBy: "Referenced By",
        description: "Description",
      },
      primaryKeyAriaLabel: "Primary Key (PK)",
      foreignKeyAriaLabel: "Foreign Key (FK)",
      enumLabel: "Enum: {{name}}",
      defaultValue: "Default: {{value}}",
    },
    indexes: {
      title: "Indexes & Keys ({{count}})",
      headers: {
        name: "Index Name",
        columns: "Columns",
        type: "Index Type",
      },
      empty: "No indexes.",
      types: {
        primary: "Primary",
        unique: "Unique",
        standard: "Standard",
      },
    },
  },
  toasts: {
    copySuccess: "Table metadata copied to clipboard.",
    copyError: "Unable to copy metadata. Please check clipboard permissions.",
    fullscreenError: "Unable to enter fullscreen mode. Please check your browser permissions.",
  },
}
