/**
 * AI Architect Studio
 * Architectural Project Core
 * Version: 1.0.0
 *
 * Shared project data model for the 2D editor and 3D engine.
 * This module does not replace or modify the existing application.
 */

const PROJECT_VERSION = "1.0.0";

function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `element-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

/**
 * Create a new architectural project.
 */
export function createProject(options = {}) {
  const now = new Date().toISOString();

  return {
    id: options.id || createId(),
    name: options.name || "New Architectural Project",
    version: PROJECT_VERSION,
    units: options.units || "m",

    settings: {
      gridEnabled: true,
      snapEnabled: true,
      gridSize: 0.1,
      defaultWallHeight: 3,
      defaultWallThickness: 0.2,
      ...options.settings
    },

    levels: [
      {
        id: createId(),
        name: "Ground Floor",
        elevation: 0,
        height: 3
      }
    ],

    elements: [],

    metadata: {
      createdAt: now,
      updatedAt: now,
      application: "AI Architect Studio"
    }
  };
}

/**
 * Create a new architectural element.
 */
export function createElement(type, properties = {}) {
  const supportedTypes = [
    "wall",
    "door",
    "window",
    "column",
    "beam",
    "slab",
    "floor",
    "roof",
    "stair",
    "furniture",
    "landscape"
  ];

  if (!supportedTypes.includes(type)) {
    throw new Error(`Unsupported element type: ${type}`);
  }

  return {
    id: properties.id || createId(),
    type,

    levelId: properties.levelId || null,

    geometry: {
      x: 0,
      y: 0,
      z: 0,
      width: 1,
      depth: 0.2,
      height: 3,
      rotation: 0,
      ...properties.geometry
    },

    properties: {
      name: type,
      visible: true,
      locked: false,
      ...properties.properties
    },

    material: {
      name: "default",
      color: "#cccccc",
      roughness: 0.8,
      metalness: 0,
      ...properties.material
    },

    metadata: {
      createdAt: new Date().toISOString(),
      ...properties.metadata
    }
  };
}

/**
 * Add an element to a project.
 */
export function addElement(project, element) {
  if (!project || !Array.isArray(project.elements)) {
    throw new Error("Invalid project");
  }

  if (!element || !element.id || !element.type) {
    throw new Error("Invalid element");
  }

  if (project.elements.some(item => item.id === element.id)) {
    throw new Error("An element with this ID already exists");
  }

  project.elements.push(deepClone(element));
  project.metadata.updatedAt = new Date().toISOString();

  return project;
}

/**
 * Update an existing element.
 */
export function updateElement(project, elementId, changes) {
  const element = project.elements.find(
    item => item.id === elementId
  );

  if (!element) {
    throw new Error(`Element not found: ${elementId}`);
  }

  if (changes.id && changes.id !== elementId) {
    throw new Error("Element IDs cannot be changed");
  }

  Object.assign(element, deepClone(changes));

  project.metadata.updatedAt = new Date().toISOString();

  return element;
}

/**
 * Remove an element from a project.
 */
export function removeElement(project, elementId) {
  const index = project.elements.findIndex(
    item => item.id === elementId
  );

  if (index === -1) {
    return false;
  }

  project.elements.splice(index, 1);
  project.metadata.updatedAt = new Date().toISOString();

  return true;
}

/**
 * Find an element by ID.
 */
export function getElement(project, elementId) {
  return project.elements.find(
    item => item.id === elementId
  ) || null;
}

/**
 * Create an independent copy of a project.
 */
export function cloneProject(project) {
  const copy = deepClone(project);
  copy.id = createId();
  copy.name = `${project.name} - Copy`;

  copy.elements = copy.elements.map(element => ({
    ...element,
    id: createId()
  }));

  copy.metadata.createdAt = new Date().toISOString();
  copy.metadata.updatedAt = new Date().toISOString();

  return copy;
}

/**
 * Validate the project structure.
 */
export function validateProject(project) {
  const errors = [];

  if (!project || typeof project !== "object") {
    return {
      valid: false,
      errors: ["Project must be an object"]
    };
  }

  if (!project.id) errors.push("Project ID is missing");

  if (!Array.isArray(project.elements)) {
    errors.push("Project elements must be an array");
  }

  if (!Array.isArray(project.levels)) {
    errors.push("Project levels must be an array");
  }

  if (Array.isArray(project.elements)) {
    const ids = new Set();

    for (const element of project.elements) {
      if (!element.id) {
        errors.push("An element has no ID");
        continue;
      }

      if (ids.has(element.id)) {
        errors.push(`Duplicate element ID: ${element.id}`);
      }

      ids.add(element.id);

      if (!element.type) {
        errors.push(`Element ${element.id} has no type`);
      }

      if (!element.geometry || typeof element.geometry !== "object") {
        errors.push(`Element ${element.id} has invalid geometry`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Convert project data to JSON.
 */
export function serializeProject(project) {
  const result = validateProject(project);

  if (!result.valid) {
    throw new Error(
      `Cannot save invalid project: ${result.errors.join(", ")}`
    );
  }

  return JSON.stringify(project, null, 2);
}

/**
 * Load a project from JSON.
 */
export function deserializeProject(json) {
  const project = typeof json === "string"
    ? JSON.parse(json)
    : deepClone(json);

  const result = validateProject(project);

  if (!result.valid) {
    throw new Error(
      `Invalid project file: ${result.errors.join(", ")}`
    );
  }

  return project;
}

export const ProjectCore = {
  createProject,
  createElement,
  addElement,
  updateElement,
  removeElement,
  getElement,
  cloneProject,
  validateProject,
  serializeProject,
  deserializeProject
};
