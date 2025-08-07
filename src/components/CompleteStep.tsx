export interface CompleteStepProps {
  data: string;
}

export function CompleteStep({ data }: CompleteStepProps) {
  return <textarea className="imported-data" value={data} />;
}
