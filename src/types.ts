import { Collection } from "framer-plugin";

export type CollectionId = Collection["id"];

export type CollectionContentType = "posts" | "authors" | "categories" | "tags";

export type SelectedCollections = {
  posts: CollectionId | null;
  authors: CollectionId | null;
  categories: CollectionId | null;
  tags: CollectionId | null;
};
