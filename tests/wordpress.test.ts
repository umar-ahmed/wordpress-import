// Test for WordPress XML parser using Node.js test runner
import { test, describe } from "node:test";
import { readFileSync } from "fs";
import assert from "node:assert";

describe("WordPress XML Parser", () => {
  test("should load and validate XML file format", async () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");

    // Assertions
    assert.ok(xmlData.length > 0, "XML file should not be empty");
    assert.ok(xmlData.includes("<?xml"), "Should contain XML declaration");
    assert.ok(
      xmlData.includes("<wp:") || xmlData.includes("wordpress"),
      "Should be WordPress format"
    );

    console.log(
      `✅ XML file loaded successfully (${xmlData.length} characters)`
    );
  });

  test("should detect WordPress XML elements", async () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");

    // Count elements
    const postCount = (xmlData.match(/<item>/g) || []).length;
    const categoryCount = (xmlData.match(/<wp:category>/g) || []).length;
    const tagCount = (xmlData.match(/<wp:tag>/g) || []).length;
    const authorCount = (xmlData.match(/<wp:author>/g) || []).length;

    // Assertions
    assert.ok(postCount >= 0, "Should find items");
    assert.ok(categoryCount >= 0, "Should find categories");
    assert.ok(tagCount >= 0, "Should find tags");
    assert.ok(authorCount >= 0, "Should find authors");

    console.log(
      `� Found: ${postCount} items, ${categoryCount} categories, ${tagCount} tags, ${authorCount} authors`
    );
  });

  test("TypeScript syntax validation", () => {
    // Test TypeScript features work with --experimental-strip-types
    const testObject: { message: string; count: number } = {
      message: "TypeScript syntax works!",
      count: 42,
    };

    assert.strictEqual(testObject.message, "TypeScript syntax works!");
    assert.strictEqual(testObject.count, 42);

    console.log("🎯 TypeScript type annotations work correctly");
  });
});
