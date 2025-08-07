import { Collection, framer, useIsAllowedTo } from "framer-plugin";
import { ImportIcon } from "./ImportIcon";
import {
  CollectionContentType,
  CollectionId,
  SelectedCollections,
} from "../types";
import {
  clearCollectionContentType,
  getCollectionByContentType,
  getCollectionById,
  getEmptyCollections,
  setCollectionContentType,
} from "../utils/framer";
import { useEffect, useState } from "react";

export interface SetupStepProps {
  onNext: () => void;
}

export function SetupStep({ onNext }: SetupStepProps) {
  const isAllowedToSaveCollectionPluginData = useIsAllowedTo(
    "Collection.setPluginData"
  );

  const [collections, setCollections] = useState<Collection[]>([]);
  const [selectedCollections, setSelectedCollections] =
    useState<SelectedCollections>({
      posts: null,
      authors: null,
      categories: null,
      tags: null,
    });

  useEffect(() => {
    const loadCollectionsAndSelections = async () => {
      try {
        const emptyCollections = await getEmptyCollections();

        setCollections(emptyCollections);

        // Load saved selections by checking plugin data on each collection
        const [
          postsCollection,
          authorsCollection,
          categoriesCollection,
          tagsCollection,
        ] = await Promise.all([
          getCollectionByContentType("posts"),
          getCollectionByContentType("authors"),
          getCollectionByContentType("categories"),
          getCollectionByContentType("tags"),
        ]);

        const selections: SelectedCollections = {
          posts: postsCollection ? postsCollection.id : null,
          authors: authorsCollection ? authorsCollection.id : null,
          categories: categoriesCollection ? categoriesCollection.id : null,
          tags: tagsCollection ? tagsCollection.id : null,
        };

        setSelectedCollections(selections);
      } catch (error) {
        console.error("Failed to load collections:", error);
      }
    };

    loadCollectionsAndSelections();
  }, []);

  const handleCollectionSelection = async (
    type: CollectionContentType,
    collectionId: CollectionId | null
  ) => {
    if (!isAllowedToSaveCollectionPluginData) {
      framer.notify("You do not have permission to save collection settings.");
      return;
    }

    const newSelections: SelectedCollections = {
      ...selectedCollections,
      [type]: collectionId,
    };

    setSelectedCollections(newSelections);

    if (!collectionId) {
      const collection = await getCollectionByContentType(type);

      if (!collection) {
        return;
      }

      // If no collection selected, clear the type
      await clearCollectionContentType(collection);

      return;
    }

    const collection = await getCollectionById(collectionId);

    if (!collection) {
      framer.notify(`Collection with ID ${collectionId} not found.`);
      return;
    }

    await setCollectionContentType(collection, type);
  };

  const canProceedToUpload = () => {
    return (
      selectedCollections.posts &&
      selectedCollections.authors &&
      selectedCollections.categories &&
      selectedCollections.tags
    );
  };

  return (
    <div className="setup-collections">
      <div className="intro">
        <div className="logo">
          <ImportIcon />
        </div>
        <div className="content">
          <h2>Setup Collections</h2>
          <p>
            First, create 4 empty collections in your Framer project for: Posts,
            Authors, Categories, and Tags. Then select them below.
          </p>
        </div>
      </div>

      <hr />

      <div className="collection-selectors">
        {(["posts", "authors", "categories", "tags"] as const).map((type) => (
          <div key={type} className="collection-selector">
            <label htmlFor={`${type}-collection`}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </label>
            <select
              id={`${type}-collection`}
              value={
                selectedCollections[type as keyof typeof selectedCollections] ??
                ""
              }
              onChange={(e) => {
                if (e.target.value === "") {
                  handleCollectionSelection(type, null);
                } else {
                  handleCollectionSelection(type, e.target.value);
                }
              }}
            >
              <option value="">Select collection...</option>
              {collections
                .filter((collection) => {
                  // Get all selected collection IDs except for the current type
                  const otherSelectedIds = Object.entries(selectedCollections)
                    .filter(([key]) => key !== type)
                    .map(([, id]) => id)
                    .filter(Boolean);

                  // Only show collections that aren't already selected for other types
                  return !otherSelectedIds.includes(collection.id);
                })
                .map((collection) => (
                  <option key={collection.id} value={collection.id}>
                    {collection.name}
                  </option>
                ))}
            </select>
          </div>
        ))}
      </div>

      <button
        className="framer-button-primary"
        disabled={!canProceedToUpload()}
        onClick={onNext}
      >
        Next
      </button>
    </div>
  );
}
