import {
  Alert,
  Button,
  Drawer,
  Form,
  Input,
  message,
  Select,
  Space,
} from "antd";
import { useAuth } from "../../auth/AuthContext";
import type { CreateUserAccountResponse } from "../../types/access";
import type { Employee } from "../../types/api";
import { ROLES, type Role } from "../../types/auth";
import { useMemo, useState } from "react";
import { ROLE_LABELS } from "../../lib/permissions";
import { usersApi } from "../../api/users";
import { getApiErrorMessage } from "../../lib/errors";
import { fullName } from "../../lib/format";

interface CreateUserAccountDrawerProps {
  open: boolean;
  employees: Employee[];
  initialEmployeeId?: string | null;
  onClose: () => void;
  onCreated: (result: CreateUserAccountResponse) => void;
}

interface Values {
  employeeId: string;
  email: string;
  roles: Role[];
  password?: string;
}

export function CreateUserAccountDrawer({
  open,
  employees,
  initialEmployeeId,
  onClose,
  onCreated,
}: CreateUserAccountDrawerProps) {
  const { can } = useAuth();
  const [form] = Form.useForm<Values>();
  const [saving, setSaving] = useState(false);

  const unlinked = useMemo(
    () => employees.filter((employee) => !employee.userId),
    [employees],
  );

  const assignableRoles: Role[] = can("roles.manage")
    ? ROLES.filter((role) => role !== "Admin")
    : ["Employee"];

  const roleOptions = assignableRoles.map((role) => ({
    value: role,
    label: ROLE_LABELS[role],
  }));

  async function handleFinish(values: Values) {
    setSaving(true);
    try {
      const result = await usersApi.create({
        employeeId: values.employeeId,
        email: values.email.trim(),
        roles: values.roles,
        password: values.password?.trim() || undefined,
      });
      onCreated(result);
    } catch (error) {
      message.error(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open={open}
      size={520}
      title="Create login account"
      onClose={onClose}
      destroyOnHidden
      extra={
        <Space>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="primary" loading={saving} onClick={() => form.submit()}>
            Create account
          </Button>
        </Space>
      }
    >
      <Alert
        type="info"
        showIcon
        className="mb-4"
        title="Accounts are created for existing employees"
        description="Pick an employee without a login, then choose roles. Leave the password blank to generate a temporary one."
      />

      <Form<Values>
        key={initialEmployeeId ?? "create"}
        form={form}
        layout="vertical"
        preserve={false}
        requiredMark="optional"
        onFinish={handleFinish}
        initialValues={{
          employeeId: initialEmployeeId ?? undefined,
          roles: ["Employee"],
        }}
      >
        <Form.Item
          label="Employee"
          name="employeeId"
          rules={[{ required: true, message: "Select an employee" }]}
        >
          <Select
            showSearch={{ optionFilterProp: "label" }}
            placeholder={
              unlinked.length
                ? "Select an employee"
                : "Every employee already has an account"
            }
            notFoundContent="No unlinked employees"
            options={unlinked.map((employee) => ({
              value: employee.id!,
              label: `${fullName(employee.firstName, employee.lastName)} . ${employee.departmentName ?? "No department"}`,
            }))}
          />
        </Form.Item>

        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: "Email is required" },
            { type: "email", message: "Enter a valid email address" },
            { max: 256, message: "Maximum 256 characters" },
          ]}
        >
          <Input autoComplete="off" />
        </Form.Item>

        <Form.Item
          label="Roles"
          name="roles"
          rules={[{ required: true, message: "Assign at least one role" }]}
        >
          <Select
            mode="multiple"
            options={roleOptions}
            placeholder="Select roles"
          />
        </Form.Item>

        <Form.Item
          label="Temporary password"
          name="password"
          rules={[{ min: 8, message: "At least 8 characters" }]}
          extra="Leave blank to let the server generate temporary password."
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
      </Form>
    </Drawer>
  );
}
