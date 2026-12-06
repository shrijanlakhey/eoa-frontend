import { useSearchParams } from "react-router";
import { useAuth } from "../../auth/AuthContext";
import { useApiQuery } from "../../hooks/useApiQuery";
import { usersApi } from "../../api/users";
import { useEffect, useMemo, useState } from "react";
import { ROLES, type Role } from "../../types/auth";
import type { UserAccount } from "../../types/access";
import {
  Button,
  Card,
  Empty,
  Input,
  message,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  type TableColumnsType,
} from "antd";
import { getApiErrorMessage } from "../../lib/errors";
import { ROLE_LABELS } from "../../lib/permissions";
import {
  DeleteOutlined,
  EditOutlined,
  KeyOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { PageHeader } from "../../components/PageHeader";
import { CreateUserAccountDrawer } from "./CreateUserAccountDrawer";
import { employeesApi } from "../../api/employees";
import { EditUserAccountModal } from "./EditUserAccountModal";
import { TemporaryPasswordModal } from "../../components/TemporaryPasswordModal";
import { queryKeys } from "../../lib/queryKeys";
import { useQueryClient } from "@tanstack/react-query";

export default function UserAccountsPage() {
  const { can } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const usersQuery = useApiQuery(queryKeys.users, (signal) =>
    usersApi.list(signal),
  );

  const employeesQuery = useApiQuery(
    queryKeys.employees,
    (signal) => employeesApi.list(signal),
    {
      enabled: can("employees.read"),
    },
  );

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [roleFilter, setRoleFilter] = useState<Role | undefined>();
  const [statusFilter, setStatusFilter] = useState<
    "active" | "inactive" | undefined
  >();

  const [createOpen, setCreateOpen] = useState(
    Boolean(searchParams.get("createFor")),
  );
  const [editing, setEditing] = useState<UserAccount | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [resettingId, setResettingId] = useState<string | null>(null);
  const [tempPassword, setTempPassword] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get("createFor")) setCreateOpen(true);
  }, [searchParams]);

  useEffect(() => {
    if (usersQuery.error) {
      message.error(usersQuery.error);
    }
  }, [usersQuery.error, message]);

  const accounts = useMemo(
    () =>
      (usersQuery.data ?? []).filter(
        (account) => !account.roles.includes("Admin"),
      ),
    [usersQuery.data],
  );

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();

    return accounts.filter((account) => {
      const matchesTerm =
        !term ||
        [
          account.email,
          account.employeeName,
          account.employeeCode,
          account.departmentName,
        ].some((value) => value?.toLowerCase().includes(term));

      const matchesRole = !roleFilter || account.roles.includes(roleFilter);
      const matchesStatus =
        !statusFilter ||
        (statusFilter === "active" ? account.isActive : !account.isActive);

      return matchesTerm && matchesRole && matchesStatus;
    });
  }, [accounts, search, roleFilter, statusFilter]);

  function closeCreate() {
    setCreateOpen(false);
    if (searchParams.has("createFor")) {
      const next = new URLSearchParams(searchParams);
      next.delete("createFor");
      setSearchParams(next, { replace: true });
    }
  }

  async function handleReset(account: UserAccount) {
    setResettingId(account.id);
    try {
      const result = await usersApi.resetPassword(account.id);
      setTempPassword(result.temporaryPassword);
    } catch (error) {
      message.error(getApiErrorMessage(error));
    } finally {
      setResettingId(null);
    }
  }

  async function handleDelete(account: UserAccount) {
    setDeletingId(account.id);
    try {
      await usersApi.remove(account.id);
      message.success("Login account deleted");

      void queryClient.invalidateQueries({ queryKey: queryKeys.users });
      void queryClient.invalidateQueries({ queryKey: queryKeys.employees });
    } catch (error) {
      message.error(getApiErrorMessage(error));
    } finally {
      setDeletingId(null);
    }
  }

  const columns: TableColumnsType<UserAccount> = [
    {
      title: "Login account",
      key: "account",
      sorter: (a, b) => a.email.localeCompare(b.email),
      render: (_, account) => (
        <div>
          <p className="m-0 font-medium text-slate-900">{account.email}</p>
          <p className="m-0 text-xs text-slate-500">
            {account.employeeName
              ? `${account.employeeName}${account.employeeCode ? ` . ${account.employeeCode}` : ""}`
              : "No employee linked"}
          </p>
        </div>
      ),
    },
    {
      title: "Roles",
      key: "roles",
      render: (_, account) => (
        <Space size={[0, 4]} wrap className="flex flex-wrap gap-2">
          {account.roles.length ? (
            account.roles.map((role) => (
              <Tag
                key={role}
                color={
                  role === "Admin"
                    ? "red"
                    : role === "HR"
                      ? "purple"
                      : role === "Manager"
                        ? "blue"
                        : "default"
                }
              >
                {ROLE_LABELS[role] ?? role}
              </Tag>
            ))
          ) : (
            <span className="text-slate-400">No roles</span>
          )}
        </Space>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 160,
      align: "right",
      render: (_, account) => (
        <Space size="small">
          {can("users.update") ? (
            <Tooltip title="Manage roles & access">
              <Button
                size="small"
                type="text"
                icon={<EditOutlined />}
                aria-label="Manage account"
                onClick={() => setEditing(account)}
              />
            </Tooltip>
          ) : null}

          {can("users.reset-password") ? (
            <Popconfirm
              title="Reset this account's password?"
              description="A temporary password is generated and existing sessions are revoked."
              okText="Reset"
              onConfirm={() => handleReset(account)}
            >
              <Tooltip title="Reset this account's password">
                <Button
                  size="small"
                  type="text"
                  icon={<KeyOutlined />}
                  aria-label="Reset password"
                  loading={resettingId === account.id}
                />
              </Tooltip>
            </Popconfirm>
          ) : null}

          {can("users.delete") ? (
            <Popconfirm
              title="Delete this login account?"
              description="The employee record is kept, only the login is removed."
              okText="Delete"
              okButtonProps={{ danger: true }}
              onConfirm={() => handleDelete(account)}
            >
              <Tooltip title="Delete this login account">
                <Button
                  size="small"
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  aria-label="Delete account"
                  loading={deletingId === account.id}
                />
              </Tooltip>
            </Popconfirm>
          ) : null}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="User accounts"
        extra={
          <Space>
            <Button
              icon={<ReloadOutlined />}
              loading={usersQuery.loading}
              onClick={usersQuery.refetch}
            >
              Refresh
            </Button>

            {can("users.create") ? (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setCreateOpen(true)}
              >
                Create account
              </Button>
            ) : null}
          </Space>
        }
      />

      <Card
        variant="outlined"
        styles={{
          body: { padding: 16 },
        }}
        style={{
          borderRadius: "1rem",
          border: "1px solid #e2e8f0",
          background: "transparent",
        }}
      >
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Input
            allowClear
            prefix={<SearchOutlined className="text-slate-400" />}
            placeholder="Search email, employee, code..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full sm:max-w-xs"
          />

          <Select
            allowClear
            placeholder="Role"
            className="w-full sm:w-44"
            value={roleFilter}
            onChange={setRoleFilter}
            options={ROLES.filter((role) => role !== "Admin").map((role) => ({
              value: role,
              label: ROLE_LABELS[role],
            }))}
          />

          <Select
            allowClear
            placeholder="Status"
            className="w-full sm:w-44"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ]}
          />

          <span className="text-slate-500">
            {rows.length} of {accounts.length ?? 0}
          </span>
        </div>

        <Table<UserAccount>
          rowKey="id"
          columns={columns}
          dataSource={rows}
          loading={usersQuery.loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `${total} accounts`,
          }}
          locale={{
            emptyText: <Empty description="No accounts match your filters" />,
          }}
          scroll={{ x: 800 }}
        />
      </Card>

      <CreateUserAccountDrawer
        open={createOpen}
        employees={employeesQuery.data ?? []}
        initialEmployeeId={searchParams.get("createFor")}
        onClose={closeCreate}
        onCreated={(result) => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.users });
          void queryClient.invalidateQueries({ queryKey: queryKeys.employees });
          closeCreate();
          if (result.temporaryPassword) {
            setTempPassword(result.temporaryPassword);
          } else {
            message.success("Login account created.");
          }
        }}
      />

      <EditUserAccountModal
        account={editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          void queryClient.invalidateQueries({ queryKey: queryKeys.users });
        }}
      />

      <TemporaryPasswordModal
        open={Boolean(tempPassword)}
        password={tempPassword}
        onClose={() => setTempPassword(null)}
      />
    </div>
  );
}
