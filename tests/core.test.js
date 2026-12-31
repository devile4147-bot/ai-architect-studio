```javascript
import {
  createProject,
  addElement,
  getElement,
  updateElement,
  removeElement,
  duplicateElement,
  addLevel,
  updateLevel,
  removeLevel,
  validateProject,
  exportProject,
  importProject,
  calculateProjectStats
} from "../src/core/ProjectCore.js";

const tests = [];

function test(name, callback) {
  tests.push({ name, callback });
}

function assert(condition, message = "Test failed") {
  if (!condition) {
    throw new Error(message);
  }
}

function assertEqual(actual, expected, message = "Values are not equal") {
  const actualText = JSON.stringify(actual);
  const expectedText = JSON.stringify(expected);

  const errorMessage =
    message +
    "\nExpected: " + expectedText +
    "\nActual: " + actualText;

  assert(actualText === expectedText, errorMessage);
}

// 1. Create project
test("Create project", () => {
  const project = createProject("Test Project");

  assert(project.id, "Project ID missing");
  assertEqual(project.name, "Test Project");
  assertEqual(project.elements.length, 0);
  assertEqual(project.levels.length, 1);
});

// 2. Add element
test("Add element", () => {
  const project = createProject();
  const element = addElement(project, {
    type: "wall",
    name: "Wall A",
    geometry: {
      width: 5,
      height: 3,
      depth: 0.2
    }
  });

  assert(element.id, "Element ID missing");
  assertEqual(project.elements.length, 1);
  assertEqual(element.type, "wall");
  assertEqual(element.geometry.width, 5);
});

// 3. Get element
test("Get element", () => {
  const project = createProject();
  const element = addElement(project, {
    type: "door"
  });

  assertEqual(
    getElement(project, element.id).type,
    "door"
  );
  assertEqual(getElement(project, "missing"), null);
});

// 4. Update element
test("Update element", () => {
  const project = createProject();
  const element = addElement(project, {
    type: "wall",
    geometry: {
      width: 2,
      height: 3,
      depth: 0.2
    }
  });

  updateElement(project, element.id, {
    name: "Updated Wall",
    geometry: {
      width: 6
    }
  });

  assertEqual(element.name, "Updated Wall");
  assertEqual(element.geometry.width, 6);
  assertEqual(element.geometry.height, 3);
});

// 5. Remove element
test("Remove element", () => {
  const project = createProject();
  const element = addElement(project, {
    type: "window"
  });

  assert(removeElement(project, element.id));
  assertEqual(project.elements.length, 0);
  assert(!removeElement(project, element.id));
});

// 6. Duplicate element
test("Duplicate element", () => {
  const project = createProject();
  const original = addElement(project, {
    type: "column",
    name: "Column A"
  });

  const copy = duplicateElement(project, original.id);

  assert(copy.id !== original.id);
  assertEqual(project.elements.length, 2);
  assertEqual(copy.type, original.type);
  assertEqual(copy.position.x, original.position.x + 1);
});

// 7. Add level
test("Add level", () => {
  const project = createProject();
  const level = addLevel(project, {
    name: "First Floor",
    elevation: 3,
    height: 3
  });

  assert(level.id);
  assertEqual(project.levels.length, 2);
  assertEqual(level.elevation, 3);
});

// 8. Update level
test("Update level", () => {
  const project = createProject();
  const level = project.levels[0];

  updateLevel(project, level.id, {
    name: "Ground Floor",
    height: 3.5
  });

  assertEqual(level.name, "Ground Floor");
  assertEqual(level.height, 3.5);
});

// 9. Remove level
test("Remove level", () => {
  const project = createProject();
  const second = addLevel(project, {
    name: "Second Floor"
  });

  const element = addElement(project, {
    type: "wall",
    levelId: second.id
  });

  assert(removeLevel(project, second.id));
  assertEqual(project.levels.length, 1);
  assertEqual(element.levelId, project.levels[0].id);
});

// 10. Validate project
test("Validate project", () => {
  const project = createProject();

  const result = validateProject(project);

  assertEqual(result.valid, true);
  assertEqual(result.errors.length, 0);
});

// 11. Export and import
test("Export and import project", () => {
  const project = createProject("Export Test");

  addElement(project, {
    type: "wall"
  });

  const exported = exportProject(project);
  const imported = importProject(exported);

  assertEqual(imported.name, "Export Test");
  assertEqual(imported.elements.length, 1);
});

// 12. Project statistics
test("Calculate project statistics", () => {
  const project = createProject();

  addElement(project, { type: "wall" });
  addElement(project, { type: "wall" });
  addElement(project, { type: "door" });

  const stats = calculateProjectStats(project);

  assertEqual(stats.totalElements, 3);
  assertEqual(stats.totalLevels, 1);
  assertEqual(stats.elementsByType.wall, 2);
  assertEqual(stats.elementsByType.door, 1);
});

// Test runner
export function runCoreTests() {
  let passed = 0;
  let failed = 0;

  const results = [];

  for (const currentTest of tests) {
    try {
      currentTest.callback();
      passed++;

      results.push({
        name: currentTest.name,
        status: "PASS"
      });

      console.log("✅ PASS:", currentTest.name);
    } catch (error) {
      failed++;

      results.push({
        name: currentTest.name,
        status: "FAIL",
        error: error.message
      });

      console.error("❌ FAIL:", currentTest.name, error);
    }
  }

  console.log("--------------------------------");
 console.log("RESULT: " + passed + " passed / " + failed + " failed");
  console.log("--------------------------------");

  return {
    passed,
    failed,
    total: tests.length,
    success: failed === 0,
    results
  };
}
```
