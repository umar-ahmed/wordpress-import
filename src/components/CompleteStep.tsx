import { CompleteIcon } from "./icons";

export interface CompleteStepProps {
  data: string;
}

export function CompleteStep({ data }: CompleteStepProps) {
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
    </div>
  );
}
