import { Form, message, Modal, Select, Switch } from "antd";
import { useAuth } from "../../auth/AuthContext";
import type { UserAccount } from "../../types/access";
import { ROLES, type Role } from "../../types/auth";
import { useState } from "react";
import { ROLE_LABELS } from "../../lib/permissions";
import { usersApi } from "../../api/users";
import { getApiErrorMessage } from "../../lib/errors";

interface EditUserAccountModalProps {
  account: UserAccount | null;
  onClose: () => void;
  onSaved: () => void;
}

interface Values {
  roles: Role[];
  isActive: boolean;
}

export function EditUserAccountModal({
  account,
  onClose,
  onSaved,
}: EditUserAccountModalProps) {
  const { can } = useAuth();
  const [form] = Form.useForm<Values>();
  const [saving, setSaving] = useState(false);

  const assignableRoles: Role[] = can("roles.manage")
    ? ROLES.filter((role) => role !== "Admin")
    : ["Employee"];

  const roleOptions = assignableRoles.map((role) => ({
    value: role,
    label: ROLE_LABELS[role],
  }));

  async function handleOk() {
    if (!account) return;

    let values: Values;
    try {
      values = await form.validateFields();
    } catch {
      return;
    }

    setSaving(true);

    try {
      await usersApi.update(account.id, values);
      message.success("Account updated");
      onSaved();
    } catch (error) {
      message.error(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={Boolean(account)}
      title={account ? `Manage ${account.email}` : "Manage account"}
      okText="Save changes"
      confirmLoading={saving}
      onCancel={onClose}
      onOk={handleOk}
      destroyOnHidden
    >
      <Form<Values>
        form={form}
        layout="vertical"
        preserve={false}
        initialValues={{
          roles: account?.roles ?? [],
          isActive: account?.isActive ?? true,
        }}
      >
        <Form.Item
          label="Roles"
          name="roles"
          rules={[{ required: true, message: "Assign at least one role" }]}
        >
          <Select mode="multiple" options={roleOptions} />
        </Form.Item>

        <Form.Item
          label="Account active"
          name="isActive"
          valuePropName="checked"
          extra="Inactive accounts cannot sign in, existing sessions are revoked."
        >
          <Switch />
        </Form.Item>
      </Form>
    </Modal>
  );
}
