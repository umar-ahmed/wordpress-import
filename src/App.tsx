import { framer, useIsAllowedTo } from "framer-plugin";
import { useState, useEffect, useRef } from "react";
import "./App.css";
import { parseWordPressXML } from "./wordpress";
import { SetupStep } from "./components/SetupStep";
import { UploadStep } from "./components/UploadStep";
import { CompleteStep } from "./components/CompleteStep";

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

        // Filter to only show empty collections with no fields
        const emptyCollections = [];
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

        setCollections(emptyCollections);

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

      setStep("complete");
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

  switch (step) {
    case "setup":
      return (
        <SetupStep
          collections={collections}
          selectedCollections={selectedCollections}
          onCollectionSelection={handleCollectionSelection}
          onNext={() => setStep("upload")}
        />
      );

    case "upload":
      return (
        <UploadStep
          isAllowedToAddItems={isAllowedToAddItems}
          isDragging={isDragging}
          onFileChange={handleFileChange}
          onBack={() => setStep("setup")}
          form={form}
        />
      );

    case "complete":
      return <CompleteStep data={data} />;

    default:
      return <div>Unexpected step</div>;
  }
}
