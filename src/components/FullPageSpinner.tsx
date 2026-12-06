import { Spin } from "antd";

export function FullPageSpinner({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <Spin size="large" />
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}
