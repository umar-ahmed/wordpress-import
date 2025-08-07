import { Collection, framer } from "framer-plugin";
import { CollectionContentType } from "../types";

export async function getAllCollections(): Promise<Collection[]> {
  return await framer.getCollections();
}

export async function getEmptyCollections(): Promise<Collection[]> {
  const allCollections = await getAllCollections();

  // Filter to only show empty collections with no fields
  const emptyCollections: Collection[] = [];
  for (const collection of allCollections) {
    try {
      const items = await collection.getItems();

      // Only include collections that have no fields and no items
      if (items.length === 0) {
        emptyCollections.push(collection);
      }
    } catch (error) {
      // Skip collections we can't access
      console.warn(`Failed to check collection ${collection.id}:`, error);
    }
  }

  return emptyCollections;
}

export async function getCollectionById(
  collectionId: string
): Promise<Collection | null> {
  const collection = await framer.getCollection(collectionId);
  return collection;
}

export async function getCollectionByContentType(
  contentType: CollectionContentType
): Promise<Collection | null> {
  const allCollections = await getAllCollections();

  for (const collection of allCollections) {
    const type = await collection.getPluginData("contentType");
    if (type === contentType) {
      return collection;
    }
  }

  return null;
}

export async function setCollectionContentType(
  collection: Collection,
  contentType: CollectionContentType
): Promise<void> {
  if (!framer.isAllowedTo("Collection.setPluginData")) {
    throw new Error("You do not have permission to set collection plugin data");
  }

  // First clear any previous selection for this type
  const previousCollection = await getCollectionByContentType(contentType);
  if (previousCollection) {
    await previousCollection.setPluginData("contentType", null);
  }

  // Then, set the content type on the new collection
  await collection.setPluginData("contentType", contentType);
}

export async function clearCollectionContentType(
  collection: Collection
): Promise<void> {
  if (!framer.isAllowedTo("Collection.setPluginData")) {
    throw new Error(
      "You do not have permission to clear collection plugin data"
    );
  }

  await collection.setPluginData("contentType", null);
}
