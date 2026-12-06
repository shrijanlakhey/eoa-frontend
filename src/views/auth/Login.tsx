import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../../auth/AuthContext";
import { useState } from "react";
import type { LoginRequest } from "../../types/api";
import { getApiErrorMessage } from "../../lib/errors";
import { Alert, Button, Form, Input } from "antd";
import { LockOutlined, MailOutlined } from "@ant-design/icons";
import team from "../../assets/team.svg";
export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const state = location.state as { from?: string; email?: string } | null;
  const redirectTo = state?.from ?? "/dashboard";

  async function handleFinish(values: LoginRequest) {
    setSubmitting(true);
    setError(null);

    try {
      await login(values);
      navigate(redirectTo, { replace: true });
    } catch (caught) {
      setError(getApiErrorMessage(caught, "Invalid email or password."));
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <div className="grid min-h-screen bg-cyan-200 lg:grid-cols-2">
      <section className="flex items-center justify-center bg-white p-6 sm:p-10">
        <div className="w-full max-w-md">
          <h1 className="m-0 mb-5 text-2xl font-semibold text-slate-900">
            Welcome back
          </h1>
          {error ? (
            <Alert
              className="mb-4"
              type="error"
              showIcon
              title={error}
              closable={{ onClose: () => setError(null) }}
            />
          ) : null}

          <Form<LoginRequest>
            layout="vertical"
            requiredMark={false}
            initialValues={{ email: state?.email ?? "" }}
            onFinish={handleFinish}
          >
            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: "Email is required" },
                { type: "email", message: "Enter a valid email address" },
              ]}
            >
              <Input
                size="large"
                prefix={<MailOutlined />}
                autoComplete="email"
              />
            </Form.Item>

            <Form.Item
              label="Password"
              name="password"
              rules={[{ required: true, message: "Password is required" }]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined />}
                autoComplete="current-password"
              />
            </Form.Item>

            <Button
              type="primary"
              size="large"
              htmlType="submit"
              block
              loading={submitting}
            >
              Sign in
            </Button>
          </Form>

          <p>
            No account yet?{" "}
            <Link to="/register" className="text-blue-500">
              Create one
            </Link>
          </p>
        </div>
      </section>
      <section className="flex justify-center">
        <img src={team} className="w-2/3" />
      </section>
    </div>
  );
}
