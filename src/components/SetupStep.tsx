import { Collection } from "framer-plugin";
import { ImportIcon } from "./ImportIcon";
import {
  CollectionContentType,
  CollectionId,
  SelectedCollections,
} from "../types";

interface SetupStepProps {
  collections: Collection[];
  selectedCollections: SelectedCollections;
  onCollectionSelection: (
    type: CollectionContentType,
    collectionId: CollectionId | null
  ) => void;
  onNext: () => void;
}

export function SetupStep({
  collections,
  selectedCollections,
  onCollectionSelection,
  onNext,
}: SetupStepProps) {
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
                  onCollectionSelection(type, null);
                } else {
                  onCollectionSelection(type, e.target.value);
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
