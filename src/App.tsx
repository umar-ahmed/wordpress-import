import { Collection, framer, useIsAllowedTo } from "framer-plugin";
import { useState, useEffect, useRef } from "react";
import "./App.css";
import { parseWordPressXML } from "./wordpress";
import { SetupStep } from "./components/SetupStep";
import { UploadStep } from "./components/UploadStep";
import { CompleteStep } from "./components/CompleteStep";
import {
  clearCollectionContentType,
  getCollectionByContentType,
  getCollectionById,
  getEmptyCollections,
  setCollectionContentType,
} from "./utils/framer";
import {
  CollectionContentType,
  CollectionId,
  SelectedCollections,
} from "./types";

export function App() {
  const isAllowedToAddItems = useIsAllowedTo("Collection.addItems");
  const isAllowedToSaveCollectionPluginData = useIsAllowedTo(
    "Collection.setPluginData"
  );

  const form = useRef<HTMLFormElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [data, setData] = useState<any>(null);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [selectedCollections, setSelectedCollections] =
    useState<SelectedCollections>({
      posts: null,
      authors: null,
      categories: null,
      tags: null,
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
