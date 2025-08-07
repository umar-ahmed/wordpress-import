import { useState } from "react";
import { CompleteIcon } from "./icons";

export interface CompleteStepProps {
  data: string;
}

export function CompleteStep({ data }: CompleteStepProps) {
  const [showData, setShowData] = useState(false);
  return (
    <div className="import-complete">
      <div className="intro">
        <div className="complete">
          <CompleteIcon />
        </div>
        <div className="content">
          <h2>Import Complete</h2>
          <p>The import process is complete! You can now close this window</p>
        </div>
      </div>

      <button
        type="button"
        className="framer-button-secondary"
        onClick={() => setShowData(!showData)}
      >
        {showData ? "Hide Data" : "Show Data"}
      </button>

      {showData && (
        <textarea
          readOnly
          value={data}
          rows={10}
          className="imported-data"
          placeholder="No data to display"
        />
      )}
    </div>
  );
}
