import {
  createProject,
  createElement,
  addElement,
  updateElement,
  removeElement,
  getElement,
  validateProject,
  serializeProject,
  deserializeProject
} from "../src/core/ProjectCore.js";

function assert(condition, message) {
  if (!condition) {
    throw new Error(`TEST FAILED: ${message}`);
  }

  console.log(`PASS: ${message}`);
}

export function runCoreTests() {
  console.log("AI Architect Studio - Core Tests");

  // Test 1: Create project
  const project = createProject({ name: "Test House" });
  assert(project.name === "Test House", "Create project");

  // Test 2: Create wall
  const wall = createElement("wall", {
    geometry: {
      width: 5,
      height: 3,
      depth: 0.2
    }
  });

  assert(wall.type === "wall", "Create wall");

  // Test 3: Add wall
  addElement(project, wall);
  assert(project.elements.length === 1, "Add wall to project");

  // Test 4: Find wall
  assert(getElement(project, wall.id) !== null, "Find wall");

  // Test 5: Update wall
  updateElement(project, wall.id, {
    geometry: {
      width: 7,
      height: 3,
      depth: 0.2
    }
  });

  assert(
    getElement(project, wall.id).geometry.width === 7,
    "Update wall dimensions"
  );

  // Test 6: Validate project
  assert(validateProject(project).valid, "Validate project");

  // Test 7: Save and reload
  const saved = serializeProject(project);
  const restored = deserializeProject(saved);

  assert(
    restored.elements.length === 1,
    "Save and restore project"
  );

  // Test 8: Remove wall
  removeElement(project, wall.id);
  assert(project.elements.length === 0, "Remove wall");

  console.log("All core tests passed.");
  return true;
}
