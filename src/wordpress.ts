export interface WordPressPostMeta {
  key: string;
  value: string;
}

export interface WordPressPost {
  id: number;
  title: string;
  link: string;
  pubDate: string;
  creator: string;
  guid: string;
  description: string;
  content: string;
  excerpt: string;
  postDate: string;
  postDateGmt: string;
  postModified: string;
  postModifiedGmt: string;
  commentStatus: string;
  pingStatus: string;
  postName: string;
  status: string;
  postParent: number;
  menuOrder: number;
  postType: string;
  postPassword: string;
  isSticky: number;
  categories: string[];
  tags: string[];
  meta: WordPressPostMeta[];
}

export interface WordPressCategory {
  termId: number;
  nicename: string;
  parent: string;
  name: string;
  description?: string;
}

export interface WordPressTag {
  termId: number;
  slug: string;
  name: string;
}

export interface WordPressAuthor {
  id: number;
  login: string;
  email: string;
  displayName: string;
  firstName: string;
  lastName: string;
}

export interface WordPressData {
  posts: WordPressPost[];
  categories: WordPressCategory[];
  tags: WordPressTag[];
  authors: WordPressAuthor[];
}

/**
 * Helper function to get text content from CDATA sections
 */
function getCDATAContent(element: Element | null): string {
  if (!element) return "";
  const textContent = element.textContent || "";
  return textContent.trim();
}

/**
 * Helper function to get numeric value from element
 */
function getNumericValue(
  element: Element | null,
  defaultValue: number = 0
): number {
  const text = getCDATAContent(element);
  const num = parseInt(text, 10);
  return isNaN(num) ? defaultValue : num;
}

/**
 * Parses a string of WordPress XML data.
 * @param data XML data
 * @returns Object with posts, categories, tags, and authors
 */
export function parseWordPressXML(data: string): WordPressData {
  // Use native DOMParser for XML parsing
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(data, "text/xml");

  // Check for parser errors
  const parserError = xmlDoc.querySelector("parsererror");
  if (parserError) {
    throw new Error(`XML parsing error: ${parserError.textContent}`);
  }

  // Check for parsing errors (alternative check)
  if (xmlDoc.documentElement.tagName === "parsererror") {
    throw new Error(`XML parsing error: ${xmlDoc.documentElement.textContent}`);
  }

  const posts: WordPressPost[] = [];
  const categories: WordPressCategory[] = [];
  const tags: WordPressTag[] = [];
  const authors: WordPressAuthor[] = [];

  // Parse authors
  const authorElements = xmlDoc.querySelectorAll("wp\\:author, author");
  authorElements.forEach((authorEl) => {
    const author: WordPressAuthor = {
      id: getNumericValue(authorEl.querySelector("wp\\:author_id, author_id")),
      login: getCDATAContent(
        authorEl.querySelector("wp\\:author_login, author_login")
      ),
      email: getCDATAContent(
        authorEl.querySelector("wp\\:author_email, author_email")
      ),
      displayName: getCDATAContent(
        authorEl.querySelector("wp\\:author_display_name, author_display_name")
      ),
      firstName: getCDATAContent(
        authorEl.querySelector("wp\\:author_first_name, author_first_name")
      ),
      lastName: getCDATAContent(
        authorEl.querySelector("wp\\:author_last_name, author_last_name")
      ),
    };
    if (!author.id || !author.login) return; // Skip incomplete authors
    authors.push(author);
  });

  // Parse categories
  const categoryElements = xmlDoc.querySelectorAll("wp\\:category, category");
  categoryElements.forEach((catEl) => {
    const category: WordPressCategory = {
      termId: getNumericValue(catEl.querySelector("wp\\:term_id, term_id")),
      nicename: getCDATAContent(
        catEl.querySelector("wp\\:category_nicename, category_nicename")
      ),
      parent: getCDATAContent(
        catEl.querySelector("wp\\:category_parent, category_parent")
      ),
      name: getCDATAContent(catEl.querySelector("wp\\:cat_name, cat_name")),
      description: getCDATAContent(
        catEl.querySelector("wp\\:category_description, category_description")
      ),
    };
    if (!category.termId || !category.nicename) return; // Skip incomplete categories
    categories.push(category);
  });

  // Parse tags
  const tagElements = xmlDoc.querySelectorAll("wp\\:tag, tag");
  tagElements.forEach((tagEl) => {
    const tag: WordPressTag = {
      termId: getNumericValue(tagEl.querySelector("wp\\:term_id, term_id")),
      slug: getCDATAContent(tagEl.querySelector("wp\\:tag_slug, tag_slug")),
      name: getCDATAContent(tagEl.querySelector("wp\\:tag_name, tag_name")),
    };
    if (!tag.termId || !tag.slug) return; // Skip incomplete tags
    tags.push(tag);
  });

  // Parse posts/items
  const itemElements = xmlDoc.querySelectorAll("item");
  itemElements.forEach((item) => {
    const postType = getCDATAContent(
      item.querySelector("wp\\:post_type, post_type")
    );

    // Only parse actual posts, not attachments or other types
    if (postType === "post") {
      // Extract categories and tags for this post
      const postCategories: string[] = [];
      const postTags: string[] = [];

      const categoryElements = item.querySelectorAll("category");
      categoryElements.forEach((catEl) => {
        const domain = catEl.getAttribute("domain");
        const content = getCDATAContent(catEl);

        if (domain === "category") {
          postCategories.push(content);
        } else if (domain === "post_tag") {
          postTags.push(content);
        }
      });

      // Extract post meta
      const postMeta: WordPressPostMeta[] = [];
      const metaElements = item.querySelectorAll("wp\\:postmeta, postmeta");
      metaElements.forEach((metaEl) => {
        const key = getCDATAContent(
          metaEl.querySelector("wp\\:meta_key, meta_key")
        );
        const value = getCDATAContent(
          metaEl.querySelector("wp\\:meta_value, meta_value")
        );
        postMeta.push({ key, value });
      });

      const post: WordPressPost = {
        id: getNumericValue(item.querySelector("wp\\:post_id, post_id")),
        title: getCDATAContent(item.querySelector("title")),
        link: getCDATAContent(item.querySelector("link")),
        pubDate: getCDATAContent(item.querySelector("pubDate")),
        creator: getCDATAContent(item.querySelector("dc\\:creator, creator")),
        guid: getCDATAContent(item.querySelector("guid")),
        description: getCDATAContent(item.querySelector("description")),
        content: getCDATAContent(
          item.querySelector("content\\:encoded, encoded")
        ),
        excerpt: getCDATAContent(item.querySelector("excerpt\\:encoded")),
        postDate: getCDATAContent(
          item.querySelector("wp\\:post_date, post_date")
        ),
        postDateGmt: getCDATAContent(
          item.querySelector("wp\\:post_date_gmt, post_date_gmt")
        ),
        postModified: getCDATAContent(
          item.querySelector("wp\\:post_modified, post_modified")
        ),
        postModifiedGmt: getCDATAContent(
          item.querySelector("wp\\:post_modified_gmt, post_modified_gmt")
        ),
        commentStatus: getCDATAContent(
          item.querySelector("wp\\:comment_status, comment_status")
        ),
        pingStatus: getCDATAContent(
          item.querySelector("wp\\:ping_status, ping_status")
        ),
        postName: getCDATAContent(
          item.querySelector("wp\\:post_name, post_name")
        ),
        status: getCDATAContent(item.querySelector("wp\\:status, status")),
        postParent: getNumericValue(
          item.querySelector("wp\\:post_parent, post_parent")
        ),
        menuOrder: getNumericValue(
          item.querySelector("wp\\:menu_order, menu_order")
        ),
        postType: postType,
        postPassword: getCDATAContent(
          item.querySelector("wp\\:post_password, post_password")
        ),
        isSticky: getNumericValue(
          item.querySelector("wp\\:is_sticky, is_sticky")
        ),
        categories: postCategories,
        tags: postTags,
        meta: postMeta,
      };

      posts.push(post);
    }
  });

  return {
    posts,
    categories,
    tags,
    authors,
  };
}
