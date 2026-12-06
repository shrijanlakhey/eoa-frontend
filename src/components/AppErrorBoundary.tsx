import { Button, Result } from "antd";
import type { ReactNode } from "react";
import { ErrorBoundary, type FallbackProps } from "react-error-boundary";
import { queryClient } from "../lib/queryClient";

function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <Result
        status="500"
        title="Something went wrong"
        subTitle={error instanceof Error ? error.message : "Unexpected error"}
        extra={
          <div className="flex justify-center gap-4">
            <Button type="primary" onClick={resetErrorBoundary}>
              Try again
            </Button>
            <Button onClick={() => window.location.reload()}>Reload</Button>
          </div>
        }
      />
    </div>
  );
}

export function AppErrorBoundary({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary
      FallbackComponent={ErrorFallback}
      onReset={() => queryClient.clear()}
    >
      {children}
    </ErrorBoundary>
  );
}
