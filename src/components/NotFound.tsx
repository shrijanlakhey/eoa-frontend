import { Button, Result } from "antd";
import { useNavigate } from "react-router";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <Result
        status="404"
        title="404"
        subTitle="That page does not exist."
        extra={
          <Button type="primary" onClick={() => navigate("/dashboard")}>
            Back to dashboard
          </Button>
        }
      />
    </div>
  );
}
