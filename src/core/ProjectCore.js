```javascript
/**
 * AI Architect Studio
 * Project Core Engine
 * Version: 1.0.0
 * مسؤول عن إدارة المشروع والعناصر والتعديلات.
 */

export const PROJECT_VERSION = "1.0.0";

export function createId(prefix = "element") {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${random}`;
}

export function createProject(name = "مشروعي المعماري") {
  const now = new Date().toISOString();

  return {
    id: createId("project"),
    name,
    version: PROJECT_VERSION,
    createdAt: now,
    updatedAt: now,

    settings: {
      units: "m",
      gridSize: 0.1,
      snapToGrid: true,
      defaultWallHeight: 3,
      defaultWallThickness: 0.2
    },

    levels: [
      {
        id: createId("level"),
        name: "الطابق الأرضي",
        elevation: 0,
        height: 3
      }
    ],

    elements: [],

    metadata: {
      author: "",
      description: "",
      location: "",
      tags: []
    }
  };
}

export function cloneProject(project) {
  if (!project || typeof project !== "object") {
    throw new Error("Invalid project");
  }

  return JSON.parse(JSON.stringify(project));
}

export function addElement(project, element = {}) {
  if (!project || !Array.isArray(project.elements)) {
    throw new Error("Invalid project structure");
  }

  const newElement = {
    id: element.id || createId("element"),
    type: element.type || "generic",
    name: element.name || "عنصر جديد",

    position: {
      x: 0,
      y: 0,
      z: 0,
      ...(element.position || {})
    },

    rotation: {
      x: 0,
      y: 0,
      z: 0,
      ...(element.rotation || {})
    },

    scale: {
      x: 1,
      y: 1,
      z: 1,
      ...(element.scale || {})
    },

    geometry: {
      width: 1,
      height: 1,
      depth: 1,
      ...(element.geometry || {})
    },

    material: {
      color: "#cccccc",
      roughness: 0.7,
      metalness: 0,
      ...(element.material || {})
    },

    visible: element.visible !== false,
    locked: element.locked === true,

    levelId:
      element.levelId ||
      project.levels?.[0]?.id ||
      null,

    properties: {
      ...(element.properties || {})
    },

    createdAt: new Date().toISOString()
  };

  project.elements.push(newElement);
  touchProject(project);

  return newElement;
}

export function getElement(project, elementId) {
  if (!project || !Array.isArray(project.elements)) {
    return null;
  }

  return project.elements.find(
    element => element.id === elementId
  ) || null;
}

export function updateElement(project, elementId, changes = {}) {
  const element = getElement(project, elementId);

  if (!element) {
    throw new Error("Element not found: " + elementId);
  }

  if (element.locked) {
    throw new Error("Element is locked");
  }

  const mergeObject = (target, source) => {
    if (!source || typeof source !== "object") {
      return target;
    }

    for (const key of Object.keys(source)) {
      const value = source[key];

      if (
        value &&
        typeof value === "object" &&
        !Array.isArray(value)
      ) {
        target[key] = mergeObject(
          target[key] && typeof target[key] === "object"
            ? target[key]
            : {},
          value
        );
      } else {
        target[key] = value;
      }
    }

    return target;
  };

  mergeObject(element, changes);
  touchProject(project);

  return element;
}

export function removeElement(project, elementId) {
  if (!project || !Array.isArray(project.elements)) {
    throw new Error("Invalid project structure");
  }

  const index = project.elements.findIndex(
    element => element.id === elementId
  );

  if (index === -1) {
    return false;
  }

  if (project.elements[index].locked) {
    throw new Error("Element is locked");
  }

  project.elements.splice(index, 1);
  touchProject(project);

  return true;
}

export function duplicateElement(project, elementId) {
  const original = getElement(project, elementId);

  if (!original) {
    throw new Error("Element not found");
  }

  const copy = JSON.parse(JSON.stringify(original));

  delete copy.createdAt;
  copy.id = createId("element");
  copy.name = `${original.name} - نسخة`;

  copy.position = {
    ...copy.position,
    x: (copy.position?.x || 0) + 1
  };

  return addElement(project, copy);
}

export function addLevel(project, level = {}) {
  if (!project || !Array.isArray(project.levels)) {
    throw new Error("Invalid project structure");
  }

  const newLevel = {
    id: createId("level"),
    name: level.name || `طابق ${project.levels.length}`,
    elevation: Number(level.elevation) || 0,
    height: Number(level.height) || 3
  };

  project.levels.push(newLevel);
  touchProject(project);

  return newLevel;
}

export function updateLevel(project, levelId, changes = {}) {
  const level = project.levels?.find(
    item => item.id === levelId
  );

  if (!level) {
    throw new Error("Level not found");
  }

  Object.assign(level, changes);
  touchProject(project);

  return level;
}

export function removeLevel(project, levelId) {
  if (!project || !Array.isArray(project.levels)) {
    throw new Error("Invalid project structure");
  }

  if (project.levels.length <= 1) {
    throw new Error("A project must have at least one level");
  }

  const index = project.levels.findIndex(
    level => level.id === levelId
  );

  if (index === -1) {
    return false;
  }

  const fallbackLevel = project.levels.find(
    level => level.id !== levelId
  );

  project.elements.forEach(element => {
    if (element.levelId === levelId) {
      element.levelId = fallbackLevel.id;
    }
  });

  project.levels.splice(index, 1);
  touchProject(project);

  return true;
}

export function validateProject(project) {
  const errors = [];

  if (!project || typeof project !== "object") {
    return {
      valid: false,
      errors: ["Project must be an object"]
    };
  }

  if (!project.id) {
    errors.push("Project ID is missing");
  }

  if (!project.name) {
    errors.push("Project name is missing");
  }

  if (!Array.isArray(project.elements)) {
    errors.push("Elements must be an array");
  }

  if (!Array.isArray(project.levels) || project.levels.length === 0) {
    errors.push("Project must have at least one level");
  }

  if (Array.isArray(project.elements)) {
    const ids = new Set();

    project.elements.forEach((element, index) => {
      if (!element.id) {
        errors.push(`Element ${index} has no ID`);
      } else if (ids.has(element.id)) {
        errors.push(`Duplicate element ID: ${element.id}`);
      } else {
        ids.add(element.id);
      }

      if (!element.type) {
        errors.push(`Element ${index} has no type`);
      }
    });
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function exportProject(project) {
  const validation = validateProject(project);

  if (!validation.valid) {
    throw new Error(validation.errors.join(", "));
  }

  return JSON.stringify(project, null, 2);
}

export function importProject(json) {
  let project;

  try {
    project = typeof json === "string"
      ? JSON.parse(json)
      : cloneProject(json);
  } catch {
    throw new Error("Invalid project JSON");
  }

  const validation = validateProject(project);

  if (!validation.valid) {
    throw new Error(validation.errors.join(", "));
  }

  return project;
}

export function calculateProjectStats(project) {
  const elements = project?.elements || [];

  const counts = {};

  elements.forEach(element => {
    counts[element.type] = (counts[element.type] || 0) + 1;
  });

  return {
    totalElements: elements.length,
    totalLevels: project?.levels?.length || 0,
    elementsByType: counts
  };
}

function touchProject(project) {
  project.updatedAt = new Date().toISOString();
}
```
