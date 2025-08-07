import { ImportIcon } from "./ImportIcon";

interface UploadStepProps {
  isAllowedToAddItems: boolean;
  isDragging: boolean;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onBack: () => void;
  form: React.RefObject<HTMLFormElement>;
}

export function UploadStep({
  isAllowedToAddItems,
  isDragging,
  onFileChange,
  onBack,
  form,
}: UploadStepProps) {
  return (
    <form ref={form} className="import-collection">
      <input
        id="file-input"
        type="file"
        name="file"
        className="file-input"
        accept=".xml"
        required
        onChange={onFileChange}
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
