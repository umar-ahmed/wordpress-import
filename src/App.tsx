import "./App.css";

import { framer } from "framer-plugin";
import { useState } from "react";

import { CompleteStep } from "./components/CompleteStep";
import { SetupStep } from "./components/SetupStep";
import { UploadStep } from "./components/UploadStep";

framer.showUI({
  width: 260,
  height: 480,
  resizable: false,
});

export function App() {
  const [step, setStep] = useState<"setup" | "upload" | "complete">("setup");
  const [data, setData] = useState<string>("");

  switch (step) {
    case "setup":
      return <SetupStep onNext={() => setStep("upload")} />;

    case "upload":
      return (
        <UploadStep
          onBack={() => {
            setData("");
            setStep("setup");
          }}
          onNext={(data) => {
            setData(JSON.stringify(data, null, 2));
            setStep("complete");
          }}
        />
      );

    case "complete":
      return <CompleteStep data={data} />;

    default:
      return <div>Unexpected step</div>;
  }
}
