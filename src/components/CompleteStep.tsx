interface CompleteStepProps {
  data: any;
}

export function CompleteStep({ data }: CompleteStepProps) {
  return <textarea className="imported-data" value={data.posts.length} />;
}
