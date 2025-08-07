import "./Loading.css";

function Spinner() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      className="spin"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="31.4159 31.4159"
      ></circle>
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        opacity={0.25}
        strokeWidth="4"
        strokeLinecap="round"
      ></circle>
    </svg>
  );
}

export interface LoadingProps {
  message?: string;
}

export function Loading({ message = "Loading..." }: LoadingProps) {
  return (
    <div className="loading">
      <Spinner />
      <p>{message}</p>
    </div>
  );
}
