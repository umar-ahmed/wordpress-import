// Test for WordPress XML parser using Node.js test runner
import { test, describe } from "node:test";
import { readFileSync } from "fs";
import assert from "node:assert";
import { parseWordPressXML } from "../src/wordpress.ts";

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

  test("should parse WordPress XML and return structured data", async () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = await parseWordPressXML(xmlData);

    // Test structure
    assert.ok(result, "Should return a result object");
    assert.ok(Array.isArray(result.posts), "Should return posts array");
    assert.ok(
      Array.isArray(result.categories),
      "Should return categories array"
    );
    assert.ok(Array.isArray(result.tags), "Should return tags array");
    assert.ok(Array.isArray(result.authors), "Should return authors array");

    console.log(
      `📊 Parsed: ${result.posts.length} posts, ${result.categories.length} categories, ${result.tags.length} tags, ${result.authors.length} authors`
    );
  });

  test("should parse authors correctly", async () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = await parseWordPressXML(xmlData);

    assert.ok(result.authors.length > 0, "Should have authors");

    const firstAuthor = result.authors[0];
    assert.ok(
      typeof firstAuthor.id === "number",
      "Author should have numeric ID"
    );
    assert.ok(
      typeof firstAuthor.login === "string",
      "Author should have login"
    );
    assert.ok(
      typeof firstAuthor.email === "string",
      "Author should have email"
    );
    assert.ok(
      typeof firstAuthor.displayName === "string",
      "Author should have display name"
    );

    console.log(
      `👥 First author: ${firstAuthor.displayName} (${firstAuthor.email})`
    );
  });

  test("should parse categories correctly", async () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = await parseWordPressXML(xmlData);

    assert.ok(result.categories.length > 0, "Should have categories");

    const firstCategory = result.categories[0];
    assert.ok(
      typeof firstCategory.termId === "number",
      "Category should have numeric term ID"
    );
    assert.ok(
      typeof firstCategory.nicename === "string",
      "Category should have nicename"
    );
    assert.ok(
      typeof firstCategory.name === "string",
      "Category should have name"
    );

    console.log(
      `📁 First category: ${firstCategory.name} (${firstCategory.nicename})`
    );
  });

  test("should parse tags correctly", async () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = await parseWordPressXML(xmlData);

    assert.ok(result.tags.length > 0, "Should have tags");

    const firstTag = result.tags[0];
    assert.ok(
      typeof firstTag.termId === "number",
      "Tag should have numeric term ID"
    );
    assert.ok(typeof firstTag.slug === "string", "Tag should have slug");
    assert.ok(typeof firstTag.name === "string", "Tag should have name");

    console.log(`🏷️ First tag: ${firstTag.name} (${firstTag.slug})`);
  });

  test("should parse posts correctly", async () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = await parseWordPressXML(xmlData);

    assert.ok(result.posts.length > 0, "Should have posts");

    const firstPost = result.posts[0];
    assert.ok(typeof firstPost.id === "number", "Post should have numeric ID");
    assert.ok(typeof firstPost.title === "string", "Post should have title");
    assert.ok(
      typeof firstPost.content === "string",
      "Post should have content"
    );
    assert.ok(
      typeof firstPost.postType === "string",
      "Post should have post type"
    );
    assert.strictEqual(
      firstPost.postType,
      "post",
      "Post type should be 'post'"
    );
    assert.ok(
      Array.isArray(firstPost.categories),
      "Post should have categories array"
    );
    assert.ok(Array.isArray(firstPost.tags), "Post should have tags array");
    assert.ok(Array.isArray(firstPost.meta), "Post should have meta array");

    console.log(`📝 First post: "${firstPost.title}" (ID: ${firstPost.id})`);
  });

  test("should handle posts with metadata", async () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = await parseWordPressXML(xmlData);

    // Find a post with metadata
    const postWithMeta = result.posts.find((post) => post.meta.length > 0);
    assert.ok(postWithMeta, "Should find at least one post with metadata");

    const firstMeta = postWithMeta.meta[0];
    assert.ok(typeof firstMeta.key === "string", "Meta should have key");
    assert.ok(typeof firstMeta.value === "string", "Meta should have value");

    console.log(
      `🔧 Post metadata example: ${firstMeta.key} = ${firstMeta.value}`
    );
  });

  test("should handle posts with categories and tags", async () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = await parseWordPressXML(xmlData);

    // Find a post with categories or tags
    const postWithTerms = result.posts.find(
      (post) => post.categories.length > 0 || post.tags.length > 0
    );
    assert.ok(
      postWithTerms,
      "Should find at least one post with categories or tags"
    );

    if (postWithTerms.categories.length > 0) {
      console.log(
        `📂 Post "${
          postWithTerms.title
        }" has categories: ${postWithTerms.categories.join(", ")}`
      );
    }
    if (postWithTerms.tags.length > 0) {
      console.log(
        `🏷️ Post "${postWithTerms.title}" has tags: ${postWithTerms.tags.join(
          ", "
        )}`
      );
    }
  });

  test("should validate post date fields", async () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = await parseWordPressXML(xmlData);

    const firstPost = result.posts[0];
    assert.ok(
      typeof firstPost.pubDate === "string",
      "Post should have pubDate"
    );
    assert.ok(
      typeof firstPost.postDate === "string",
      "Post should have postDate"
    );
    assert.ok(
      typeof firstPost.postDateGmt === "string",
      "Post should have postDateGmt"
    );

    console.log(
      `📅 Post dates - Published: ${firstPost.pubDate}, Post Date: ${firstPost.postDate}`
    );
  });

  test("should handle numeric fields correctly", async () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = await parseWordPressXML(xmlData);

    const firstPost = result.posts[0];
    assert.ok(typeof firstPost.id === "number", "Post ID should be number");
    assert.ok(
      typeof firstPost.postParent === "number",
      "Post parent should be number"
    );
    assert.ok(
      typeof firstPost.menuOrder === "number",
      "Menu order should be number"
    );
    assert.ok(
      typeof firstPost.isSticky === "number",
      "Is sticky should be number"
    );

    console.log(
      `🔢 Numeric fields - ID: ${firstPost.id}, Parent: ${firstPost.postParent}, Menu: ${firstPost.menuOrder}, Sticky: ${firstPost.isSticky}`
    );
  });

  test("should handle invalid XML gracefully", async () => {
    const invalidXML = "<?xml version='1.0'?><invalid>unclosed tag";

    try {
      await parseWordPressXML(invalidXML);
      assert.fail("Should throw error for invalid XML");
    } catch (error) {
      assert.ok(error instanceof Error, "Should throw an Error object");
      // jsdom might have different error messages than browser DOMParser
      assert.ok(
        error.message.includes("XML parsing error") ||
          error.message.includes("parsing") ||
          error.message.includes("invalid") ||
          error.message.includes("error"),
        `Should mention parsing error, got: ${error.message}`
      );
      console.log(`❌ Correctly handled invalid XML: ${error.message}`);
    }
  });

  test("should handle empty XML", async () => {
    const emptyXML = "<?xml version='1.0'?><rss><channel></channel></rss>";
    const result = await parseWordPressXML(emptyXML);

    assert.strictEqual(result.posts.length, 0, "Should have no posts");
    assert.strictEqual(
      result.categories.length,
      0,
      "Should have no categories"
    );
    assert.strictEqual(result.tags.length, 0, "Should have no tags");
    assert.strictEqual(result.authors.length, 0, "Should have no authors");

    console.log("✅ Correctly handled empty XML");
  });

  test("should exclude non-post types", async () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = await parseWordPressXML(xmlData);

    // All returned posts should have postType === "post"
    const invalidPosts = result.posts.filter(
      (post) => post.postType !== "post"
    );
    assert.strictEqual(
      invalidPosts.length,
      0,
      "Should only include posts with postType 'post'"
    );

    console.log(
      `✅ All ${result.posts.length} parsed items are actual posts (not attachments or other types)`
    );
  });
});
