import { WordPressData } from "../wordpress";

export interface CompleteStepProps {
  data: WordPressData;
}

export function CompleteStep({ data }: CompleteStepProps) {
  return <textarea className="imported-data" value={data.posts.length} />;
}
