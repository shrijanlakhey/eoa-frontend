import { useNavigate } from "react-router";
import { useAuth } from "../../auth/AuthContext";
import type { Employee } from "../../types/api";
import { useState } from "react";
import { useApiQuery } from "../../hooks/useApiQuery";
import { usersApi } from "../../api/users";
import {
  Alert,
  Badge,
  Button,
  Card,
  message,
  Skeleton,
  Space,
  Tag,
} from "antd";
import { getApiErrorMessage } from "../../lib/errors";
import { KeyOutlined, LoginOutlined } from "@ant-design/icons";
import { ROLE_LABELS } from "../../lib/permissions";
import { TemporaryPasswordModal } from "../../components/TemporaryPasswordModal";
import { queryKeys } from "../../lib/queryKeys";

export function EmployeeAccountCard({ employee }: { employee: Employee }) {
  const { can } = useAuth();
  const navigate = useNavigate();
  const [resetting, setResetting] = useState(false);
  const [tempPassword, setTempPassword] = useState<string | null>(null);

  const canReadAccounts = can("users.read");

  const query = useApiQuery(
    queryKeys.users,
    (signal) => usersApi.list(signal),
    {
      enabled: canReadAccounts && Boolean(employee.userId),
    },
  );
  if (!canReadAccounts) return null;

  const account = query.data?.find((item) => item.id === employee.userId);

  async function handleReset() {
    if (!employee.userId) return;
    setResetting(true);
    try {
      const result = await usersApi.resetPassword(employee.userId);
      setTempPassword(result.temporaryPassword);
    } catch (error) {
      message.error(getApiErrorMessage(error));
    } finally {
      setResetting(false);
    }
  }

  return (
    <Card variant="outlined" title="Login account" className="mb-6">
      {!employee.userId ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span>No login account is linked to this employee.</span>
          {can("users.create") ? (
            <Button
              type="primary"
              icon={<LoginOutlined />}
              onClick={() => navigate(`/users?createFor=${employee.id}`)}
            >
              Create login account
            </Button>
          ) : null}
        </div>
      ) : query.loading ? (
        <Skeleton active paragraph={{ rows: 2 }} />
      ) : query.error ? (
        <Alert type="error" showIcon title={query.error} />
      ) : account ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              status={account.isActive ? "success" : "default"}
              text={account.isActive ? "Active" : "Inactive"}
            />
            <span className="text-slate-700">{account.email}</span>
            {account.employeeCode ? <Tag>{account.employeeCode}</Tag> : null}
          </div>

          <Space size={[0, 4]} wrap className="gap-2">
            {account.roles.map((role) => (
              <Tag key={role}>{ROLE_LABELS[role] ?? role}</Tag>
            ))}
          </Space>

          <Space>
            <Button
              onClick={() =>
                navigate(`/users?search=${encodeURIComponent(account.email)}`)
              }
            >
              Manage account
            </Button>
            {can("users.reset-password") ? (
              <Button
                icon={<KeyOutlined />}
                loading={resetting}
                onClick={handleReset}
              >
                Reset password
              </Button>
            ) : null}
          </Space>
        </div>
      ) : (
        <span className="text-slate-500">Account details are unavailable.</span>
      )}

      <TemporaryPasswordModal
        open={Boolean(tempPassword)}
        password={tempPassword}
        onClose={() => setTempPassword(null)}
      />
    </Card>
  );
}
