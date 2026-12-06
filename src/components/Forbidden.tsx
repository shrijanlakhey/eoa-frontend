import { Button, Result } from "antd";
import { useNavigate } from "react-router";

export function Forbidden() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <Result
        status="403"
        title="Access Denied"
        subTitle="Sorry, you are not authorized to access this page."
        extra={
          <Button type="primary" onClick={() => navigate("/dashboard")}>
            Back to dashboard
          </Button>
        }
      />
    </div>
  );
}
