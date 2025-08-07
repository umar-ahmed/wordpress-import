import "./App.css";

import { framer } from "framer-plugin";
import { Suspense, useState } from "react";

import { CompleteStep } from "./components/CompleteStep";
import { SetupStep } from "./components/SetupStep";
import { UploadStep } from "./components/UploadStep";
import { Loading } from "./components/Loading";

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
      return (
        <Suspense fallback={<Loading message="Loading collections" />}>
          <SetupStep onNext={() => setStep("upload")} />
        </Suspense>
      );

    case "upload":
      return (
        <Suspense fallback={<Loading message="Processing XML file" />}>
          <UploadStep
            onBack={() => {
              setData("");
              setStep("setup");
            }}
            onNext={(data) => {
              console.log("data:", data);
              setData(JSON.stringify(data, null, 2));
              setStep("complete");
            }}
          />
        </Suspense>
      );

    case "complete":
      return <CompleteStep data={data} />;

    default:
      return <div>Unexpected step</div>;
  }
}
