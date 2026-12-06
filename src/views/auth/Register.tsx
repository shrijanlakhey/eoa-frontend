import { Link } from "react-router";
import { useAuth } from "../../auth/AuthContext";
import { message, Button, Form, Input } from "antd";
import { useState } from "react";
import type { RegisterRequest } from "../../types/api";
import { getApiErrorMessage } from "../../lib/errors";
import { LockOutlined, MailOutlined } from "@ant-design/icons";
import business from "../../assets/business.svg";

interface RegisterFormValues extends RegisterRequest {
  confirmPassword: string;
}

export default function Register() {
  const { register } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  async function handleFinish(values: RegisterFormValues) {
    setSubmitting(true);

    try {
      const confirmation = await register({
        email: values.email.trim(),
        password: values.password,
      });
      message.success(confirmation || "Account created, please sign in.");
    } catch (caught) {
      message.error(getApiErrorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-cyan-200 lg:grid-cols-2">
      <section className="flex items-center justify-center bg-white p-6 sm:p-10">
        <div className="w-full max-w-md">
          <h1 className="m-0 mb-5 text-2xl font-semibold text-slate-900">
            Create an account
          </h1>
          <Form<RegisterFormValues>
            layout="vertical"
            requiredMark={false}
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
              rules={[
                { required: true, message: "Password is required" },
                { min: 8, message: "At least 8 characters" },
                { pattern: /[A-Z]/, message: "Include an uppercase letter" },
                { pattern: /[0-9]/, message: "Include a digit" },
                { pattern: /[^A-Za-z0-9]/, message: "Include a symbol" },
              ]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined />}
                autoComplete="new-password"
              />
            </Form.Item>

            <Form.Item
              label="Confirm Password"
              name="confirmPassword"
              dependencies={["password"]}
              rules={[
                { required: true, message: "Confirm your password" },
                ({ getFieldValue }) => ({
                  validator: (_, value) =>
                    !value || getFieldValue("password") === value
                      ? Promise.resolve()
                      : Promise.reject(new Error("Passwords do not match")),
                }),
              ]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined />}
                autoComplete="new-password"
              />
            </Form.Item>

            <Button
              type="primary"
              size="large"
              htmlType="submit"
              block
              loading={submitting}
            >
              Create account
            </Button>
          </Form>

          <p>
            Already registered?{" "}
            <Link to="/login" className="text-blue-500">
              Log in
            </Link>
          </p>
        </div>
      </section>
      <section className="flex justify-center">
        <img src={business} className="w-2/3" />
      </section>
    </div>
  );
}
