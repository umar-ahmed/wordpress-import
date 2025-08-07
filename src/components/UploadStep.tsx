import { useEffect, useRef, useState } from "react";
import { parseWordPressXML, WordPressData } from "../wordpress";
import { ImportIcon } from "./icons";
import { useIsAllowedTo } from "framer-plugin";
import { suspend } from "suspend-react";

export interface UploadStepProps {
  onBack: () => void;
  onNext: (data: WordPressData) => void;
}

export function UploadStep({ onBack, onNext }: UploadStepProps) {
  const isAllowedToAddItems = useIsAllowedTo("Collection.addItems");
  const form = useRef<HTMLFormElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [data, setData] = useState<WordPressData | null>(null);

  const processedData = suspend(async () => {
    if (!data) {
      return null;
    }

    await new Promise((resolve) => setTimeout(resolve, 5000));

    return {
      numPosts: data.posts.length,
      numAuthors: data.authors.length,
      numCategories: data.categories.length,
      numTags: data.tags.length,
    };
  }, [data]);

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

      setData(parsedData);
      //   onNext(parsedData);
    };
    reader.readAsText(file);
  };

  if (processedData) {
    return (
      <div className="import-summary">
        <div>
          <h2>Import Summary</h2>
          <p>The following items were extracted from the XML file:</p>

          <dl className="import-summary-stats">
            <dt>Posts</dt>
            <dd>{processedData.numPosts}</dd>
            <dt>Authors</dt>
            <dd>{processedData.numAuthors}</dd>
            <dt>Categories</dt>
            <dd>{processedData.numCategories}</dd>
            <dt>Tags</dt>
            <dd>{processedData.numTags}</dd>
          </dl>

          <div className="import-summary-note">
            <strong>Note:</strong> Existing items in your collections will not
            be modified or deleted. Only new items from the XML file will be
            added.
          </div>
        </div>
        <div className="button-group">
          <button
            type="button"
            className="framer-button-secondary"
            onClick={() => setData(null)}
          >
            Reset
          </button>
          <button
            className="framer-button-primary"
            onClick={() => {
              if (data) {
                onNext(data);
              }
            }}
          >
            Import
          </button>
        </div>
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
              onClick={onBack}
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
