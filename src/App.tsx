import { framer, useIsAllowedTo } from "framer-plugin";
import { useState, useEffect, useRef } from "react";
import "./App.css";
import { parseWordPressXML } from "./wordpress";

function ImportIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none">
      <path
        d="M 9 1.4 C 12.59 1.4 15.5 2.799 15.5 4.525 C 15.5 6.251 12.59 7.65 9 7.65 C 5.41 7.65 2.5 6.251 2.5 4.525 C 2.5 2.799 5.41 1.4 9 1.4 Z M 15.5 8.9 C 15.5 10.626 12.59 12.025 9 12.025 C 5.41 12.025 2.5 10.626 2.5 8.9 C 2.5 8.037 2.5 6.4 2.5 6.4 C 2.5 8.126 5.41 9.525 9 9.525 C 12.59 9.525 15.5 8.126 15.5 6.4 C 15.5 6.4 15.5 8.037 15.5 8.9 Z M 15.5 13.275 C 15.5 15.001 12.59 16.4 9 16.4 C 5.41 16.4 2.5 15.001 2.5 13.275 C 2.5 12.412 2.5 10.775 2.5 10.775 C 2.5 12.501 5.41 13.9 9 13.9 C 12.59 13.9 15.5 12.501 15.5 10.775 C 15.5 10.775 15.5 12.412 15.5 13.275 Z"
        fill="rgb(0, 153, 255)"
      ></path>
    </svg>
  );
}

export function App() {
  const isAllowedToAddItems = useIsAllowedTo("Collection.addItems");
  const isAllowedToSaveCollectionPluginData = useIsAllowedTo(
    "Collection.setPluginData"
  );

  const form = useRef<HTMLFormElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [data, setData] = useState<any>(null);
  const [collections, setCollections] = useState<any[]>([]);
  const [selectedCollections, setSelectedCollections] = useState({
    posts: "",
    authors: "",
    categories: "",
    tags: "",
  });
  const [step, setStep] = useState<"setup" | "upload" | "complete">("setup");

  useEffect(() => {
    void framer.showUI({
      width: 260,
      height: 480,
      resizable: false,
    });
  }, []);

  useEffect(() => {
    const loadCollectionsAndSelections = async () => {
      try {
        const allCollections = await framer.getCollections();
        setCollections(allCollections);

        // Load saved selections by checking plugin data on each collection
        const selections = {
          posts: "",
          authors: "",
          categories: "",
          tags: "",
        };

        for (const collection of allCollections) {
          try {
            const contentType = await collection.getPluginData("contentType");
            if (
              contentType &&
              (contentType === "posts" ||
                contentType === "authors" ||
                contentType === "categories" ||
                contentType === "tags")
            ) {
              selections[contentType as keyof typeof selections] =
                collection.id;
            }
          } catch (error) {
            // Ignore errors for individual collections
            console.warn(
              `Failed to load plugin data for collection ${collection.id}:`,
              error
            );
          }
        }

        setSelectedCollections(selections);

        // If all collections are selected, go to upload step
        if (
          selections.posts &&
          selections.authors &&
          selections.categories &&
          selections.tags
        ) {
          setStep("upload");
        }
      } catch (error) {
        console.error("Failed to load collections:", error);
      }
    };

    loadCollectionsAndSelections();
  }, []);

  useEffect(() => {
    if (!isAllowedToAddItems) return;
    if (!form.current) return;

    const handleDragOver = (event: DragEvent) => {
      event.preventDefault();
      setIsDragging(true);
    };

    const handleDragLeave = (event: DragEvent) => {
      if (!event.relatedTarget) {
        setIsDragging(false);
      }
    };

    const handleDrop = (event: DragEvent) => {
      event.preventDefault();
      setIsDragging(false);

      const file = event.dataTransfer?.files[0];
      if (!file?.name.endsWith(".xml")) return;

      const input = document.getElementById("file-input") as HTMLInputElement;
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      input.files = dataTransfer.files;
      form.current?.requestSubmit();
    };

    form.current.addEventListener("dragover", handleDragOver);
    form.current.addEventListener("dragleave", handleDragLeave);
    form.current.addEventListener("drop", handleDrop);

    return () => {
      form.current?.removeEventListener("dragover", handleDragOver);
      form.current?.removeEventListener("dragleave", handleDragLeave);
      form.current?.removeEventListener("drop", handleDrop);
    };
  }, [isAllowedToAddItems]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !file.name.endsWith(".xml")) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const xmlData = e.target?.result as string;

      if (!xmlData) return;

      const parsedData = parseWordPressXML(xmlData);

      setData(JSON.stringify(parsedData, null, 2));
    };
    reader.readAsText(file);
  };

  const handleCollectionSelection = async (
    type: string,
    collectionId: string
  ) => {
    if (!isAllowedToSaveCollectionPluginData) {
      framer.notify("You do not have permission to save collection settings.");
      return;
    }

    const newSelections = {
      ...selectedCollections,
      [type]: collectionId,
    };

    setSelectedCollections(newSelections);

    // Save content type to the collection's plugin data
    try {
      // First clear any previous selection for this type
      const previousCollectionId =
        selectedCollections[type as keyof typeof selectedCollections];
      if (previousCollectionId) {
        const previousCollection = collections.find(
          (c) => c.id === previousCollectionId
        );
        if (previousCollection) {
          await previousCollection.setPluginData("contentType", "");
        }
      }

      // Set the content type on the new collection
      if (collectionId) {
        const selectedCollection = collections.find(
          (c) => c.id === collectionId
        );
        if (selectedCollection) {
          await selectedCollection.setPluginData("contentType", type);
        }
      }
    } catch (error) {
      console.error("Failed to save collection content type:", error);
    }
  };

  const canProceedToUpload = () => {
    return (
      selectedCollections.posts &&
      selectedCollections.authors &&
      selectedCollections.categories &&
      selectedCollections.tags
    );
  };

  if (data) {
    return <textarea className="imported-data" value={data.posts.length} />;
  }

  if (step === "setup") {
    return (
      <div className="setup-collections">
        <div className="intro">
          <div className="logo">
            <ImportIcon />
          </div>
          <div className="content">
            <h2>Setup Collections</h2>
            <p>
              First, create 4 empty collections in your Framer project for:
              Posts, Authors, Categories, and Tags. Then select them below.
            </p>
          </div>
        </div>

        <hr />

        <div className="collection-selectors">
          {["posts", "authors", "categories", "tags"].map((type) => (
            <div key={type} className="collection-selector">
              <label htmlFor={`${type}-collection`}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </label>
              <select
                id={`${type}-collection`}
                value={
                  selectedCollections[type as keyof typeof selectedCollections]
                }
                onChange={(e) =>
                  handleCollectionSelection(type, e.target.value)
                }
              >
                <option value="">Select a collection...</option>
                {collections.map((collection) => (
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
          onClick={() => setStep("upload")}
        >
          Continue to Upload
        </button>
      </div>
    );
  }

  return (
    <form ref={form} className="import-collection">
      <input
        id="file-input"
        type="file"
        name="file"
        className="file-input"
        accept=".xml"
        required
        onChange={handleFileChange}
        disabled={!isAllowedToAddItems}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0,
          cursor: "pointer",
        }}
      />

      {isDragging && (
        <div className="dropzone dragging">
          <p>Drop XML file to import</p>
        </div>
      )}

      {!isDragging && (
        <>
          <div className="intro">
            <div className="logo">
              <ImportIcon />
            </div>
            <div className="content">
              <h2>Upload XML</h2>
              <p>
                In your WordPress admin, go to Tools &gt; Export. Choose "Posts"
                instead of "All" to export. Click "Download Export File" to get
                an .xml file
              </p>
            </div>
          </div>

          <div className="button-group">
            <button
              type="button"
              className="framer-button-secondary"
              onClick={() => setStep("setup")}
            >
              Back
            </button>
            <button
              className="framer-button-primary"
              disabled={!isAllowedToAddItems}
              title={
                isAllowedToAddItems ? undefined : "Insufficient permissions"
              }
              onClick={(event) => {
                event.preventDefault();

                const input = document.getElementById(
                  "file-input"
                ) as HTMLInputElement;
                input.click();
              }}
            >
              Upload File
            </button>
          </div>
        </>
      )}
    </form>
  );
}
