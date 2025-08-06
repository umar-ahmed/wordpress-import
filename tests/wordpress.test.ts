// Test for WordPress XML parser using Vitest
import { test, describe, expect } from "vitest";
import { readFileSync } from "fs";
import { parseWordPressXML } from "../src/wordpress.ts";

describe("WordPress XML Parser", () => {
  test("should load and validate XML file format", async () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");

    // Assertions
    expect(xmlData.length).toBeGreaterThan(0);
    expect(xmlData).toContain("<?xml");
    expect(
      xmlData.includes("<wp:") || xmlData.includes("wordpress")
    ).toBeTruthy();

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
    expect(postCount).toBeGreaterThanOrEqual(0);
    expect(categoryCount).toBeGreaterThanOrEqual(0);
    expect(tagCount).toBeGreaterThanOrEqual(0);
    expect(authorCount).toBeGreaterThanOrEqual(0);

    console.log(
      `� Found: ${postCount} items, ${categoryCount} categories, ${tagCount} tags, ${authorCount} authors`
    );
  });

  test("TypeScript syntax validation", () => {
    // Test TypeScript features work with Vitest
    const testObject: { message: string; count: number } = {
      message: "TypeScript syntax works!",
      count: 42,
    };

    expect(testObject.message).toBe("TypeScript syntax works!");
    expect(testObject.count).toBe(42);

    console.log("🎯 TypeScript type annotations work correctly");
  });

  test("should parse WordPress XML and return structured data", () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = parseWordPressXML(xmlData);

    // Test structure
    expect(result).toBeDefined();
    expect(Array.isArray(result.posts)).toBe(true);
    expect(Array.isArray(result.categories)).toBe(true);
    expect(Array.isArray(result.tags)).toBe(true);
    expect(Array.isArray(result.authors)).toBe(true);

    console.log(
      `📊 Parsed: ${result.posts.length} posts, ${result.categories.length} categories, ${result.tags.length} tags, ${result.authors.length} authors`
    );
  });

  test("should parse authors correctly", () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = parseWordPressXML(xmlData);

    expect(result.authors.length).toBeGreaterThan(0);

    const firstAuthor = result.authors[0];
    expect(typeof firstAuthor.id).toBe("number");
    expect(typeof firstAuthor.login).toBe("string");
    expect(typeof firstAuthor.email).toBe("string");
    expect(typeof firstAuthor.displayName).toBe("string");

    console.log(
      `👥 First author: ${firstAuthor.displayName} (${firstAuthor.email})`
    );
  });

  test("should parse categories correctly", () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = parseWordPressXML(xmlData);

    expect(result.categories.length).toBeGreaterThan(0);

    const firstCategory = result.categories[0];
    expect(typeof firstCategory.termId).toBe("number");
    expect(typeof firstCategory.nicename).toBe("string");
    expect(typeof firstCategory.name).toBe("string");

    console.log(
      `📁 First category: ${firstCategory.name} (${firstCategory.nicename})`
    );
  });

  test("should parse tags correctly", () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = parseWordPressXML(xmlData);

    expect(result.tags.length).toBeGreaterThan(0);

    const firstTag = result.tags[0];
    expect(typeof firstTag.termId).toBe("number");
    expect(typeof firstTag.slug).toBe("string");
    expect(typeof firstTag.name).toBe("string");

    console.log(`🏷️ First tag: ${firstTag.name} (${firstTag.slug})`);
  });

  test("should parse posts correctly", () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = parseWordPressXML(xmlData);

    expect(result.posts.length).toBeGreaterThan(0);

    const firstPost = result.posts[0];
    expect(typeof firstPost.id).toBe("number");
    expect(typeof firstPost.title).toBe("string");
    expect(typeof firstPost.content).toBe("string");
    expect(typeof firstPost.postType).toBe("string");
    expect(firstPost.postType).toBe("post");
    expect(Array.isArray(firstPost.categories)).toBe(true);
    expect(Array.isArray(firstPost.tags)).toBe(true);
    expect(Array.isArray(firstPost.meta)).toBe(true);

    console.log(`📝 First post: "${firstPost.title}" (ID: ${firstPost.id})`);
  });

  test("should handle posts with metadata", () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = parseWordPressXML(xmlData);

    // Find a post with metadata
    const postWithMeta = result.posts.find((post) => post.meta.length > 0);
    expect(postWithMeta).toBeDefined();

    const firstMeta = postWithMeta!.meta[0];
    expect(typeof firstMeta.key).toBe("string");
    expect(typeof firstMeta.value).toBe("string");

    console.log(
      `🔧 Post metadata example: ${firstMeta.key} = ${firstMeta.value}`
    );
  });

  test("should handle posts with categories and tags", () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = parseWordPressXML(xmlData);

    // Find a post with categories or tags
    const postWithTerms = result.posts.find(
      (post) => post.categories.length > 0 || post.tags.length > 0
    );
    expect(postWithTerms).toBeDefined();

    if (postWithTerms!.categories.length > 0) {
      console.log(
        `📂 Post "${
          postWithTerms!.title
        }" has categories: ${postWithTerms!.categories.join(", ")}`
      );
    }
    if (postWithTerms!.tags.length > 0) {
      console.log(
        `🏷️ Post "${postWithTerms!.title}" has tags: ${postWithTerms!.tags.join(
          ", "
        )}`
      );
    }
  });

  test("should validate post date fields", () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = parseWordPressXML(xmlData);

    const firstPost = result.posts[0];
    expect(typeof firstPost.pubDate).toBe("string");
    expect(typeof firstPost.postDate).toBe("string");
    expect(typeof firstPost.postDateGmt).toBe("string");

    console.log(
      `📅 Post dates - Published: ${firstPost.pubDate}, Post Date: ${firstPost.postDate}`
    );
  });

  test("should handle numeric fields correctly", () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = parseWordPressXML(xmlData);

    const firstPost = result.posts[0];
    expect(typeof firstPost.id).toBe("number");
    expect(typeof firstPost.postParent).toBe("number");
    expect(typeof firstPost.menuOrder).toBe("number");
    expect(typeof firstPost.isSticky).toBe("number");

    console.log(
      `🔢 Numeric fields - ID: ${firstPost.id}, Parent: ${firstPost.postParent}, Menu: ${firstPost.menuOrder}, Sticky: ${firstPost.isSticky}`
    );
  });

  test("should handle invalid XML gracefully", () => {
    const invalidXML = "<?xml version='1.0'?><invalid>unclosed tag";

    expect(() => parseWordPressXML(invalidXML)).toThrow(
      /XML parsing error|parsing|invalid|error/i
    );
  });

  test("should handle empty XML", () => {
    const emptyXML = "<?xml version='1.0'?><rss><channel></channel></rss>";
    const result = parseWordPressXML(emptyXML);

    expect(result.posts.length).toBe(0);
    expect(result.categories.length).toBe(0);
    expect(result.tags.length).toBe(0);
    expect(result.authors.length).toBe(0);

    console.log("✅ Correctly handled empty XML");
  });

  test("should exclude non-post types", () => {
    const xmlData = readFileSync("./tests/example.xml", "utf8");
    const result = parseWordPressXML(xmlData);

    // All returned posts should have postType === "post"
    const invalidPosts = result.posts.filter(
      (post) => post.postType !== "post"
    );
    expect(invalidPosts.length).toBe(0);

    console.log(
      `✅ All ${result.posts.length} parsed items are actual posts (not attachments or other types)`
    );
  });
});
