import { useEffect, useMemo, useState } from "react";
import { rolesApi } from "../../api/roles";
import { useApiQuery } from "../../hooks/useApiQuery";
import {
  Button,
  Card,
  Checkbox,
  Empty,
  Input,
  message,
  Space,
  Table,
  Tag,
  Tooltip,
  type TableColumnsType,
} from "antd";
import { ROLE_LABELS } from "../../lib/permissions";
import {
  ReloadOutlined,
  SaveOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import type { Role } from "../../types/auth";
import { PageHeader } from "../../components/PageHeader";
import { useAuth } from "../../auth/AuthContext";
import type { PermissionItem, RolePermissions } from "../../types/access";
import { getApiErrorMessage } from "../../lib/errors";
import { queryKeys } from "../../lib/queryKeys";

const PROTECTED_ADMIN_PERMISSIONS: ReadonlySet<string> = new Set([
  "roles.manage",
  "permissions.manage",
]);

function roleLabel(name: string) {
  return ROLE_LABELS[name as Role] ?? name;
}

function samePermissions(a: readonly string[], b: readonly string[]) {
  if (a.length !== b.length) return false;
  const set = new Set(b);
  return a.every((permission) => set.has(permission));
}

export default function RolesPermissionsPage() {
  const { can, user, refreshUser } = useAuth();

  const canManage = can("permissions.manage");

  const rolesQuery = useApiQuery(queryKeys.roles, (signal) =>
    rolesApi.list(signal),
  );
  const permissionsQuery = useApiQuery(queryKeys.permissions, (signal) =>
    rolesApi.permissions(signal),
  );

  const roles = rolesQuery.data ?? [];
  const permissions = permissionsQuery.data ?? [];

  const [drafts, setDrafts] = useState<Record<string, string[]>>({});
  const [savingRoleId, setSavingRoleId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const next: Record<string, string[]> = {};
    for (const role of rolesQuery.data ?? []) {
      next[role.id] = [...role.permissions];
    }
    setDrafts(next);
  }, [rolesQuery.data]);

  useEffect(() => {
    const error = rolesQuery.error ?? permissionsQuery.error;
    if (error) {
      message.error(error);
    }
  }, [rolesQuery.error, permissionsQuery.error]);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return permissions.filter(
      (permission) =>
        !term ||
        permission.name.toLowerCase().includes(term) ||
        (permission.description?.toLowerCase().includes(term) ?? false),
    );
  }, [permissions, search]);

  function toggle(roleId: string, permission: string, checked: boolean) {
    setDrafts((pervious) => {
      const next = new Set(pervious[roleId] ?? []);
      if (checked) next.add(permission);
      else next.delete(permission);
      return { ...pervious, [roleId]: [...next] };
    });
  }

  function isDirty(role: RolePermissions) {
    const draft = drafts[role.id];
    if (!draft) return false;
    return !samePermissions(draft, role.permissions);
  }

  function isProtected(role: RolePermissions, permission: string) {
    return role.name === "Admin" && PROTECTED_ADMIN_PERMISSIONS.has(permission);
  }

  async function saveRole(role: RolePermissions) {
    const draft = drafts[role.id];
    if (!draft) return;

    setSavingRoleId(role.id);

    try {
      await rolesApi.updatePermissions(role.id, draft);
      message.success(`${roleLabel(role.name)} permissions updated`);
      rolesQuery.refetch();

      if (user?.roles.some((name) => name === role.name)) {
        await refreshUser().catch(() => undefined);
      }
    } catch (error) {
      message.error(getApiErrorMessage(error));
    } finally {
      setSavingRoleId(null);
    }
  }

  const columns: TableColumnsType<PermissionItem> = [
    {
      title: "Permission",
      dataIndex: "name",
      key: "name",
      width: 200,
      render: (_: unknown, permission) => (
        <div>
          <p className="m-0 font-mono text-xs text-slate-900">
            {permission.name}
          </p>
          {permission.description ? (
            <p className="m-0 text-xs text-slate-500">
              {permission.description}
            </p>
          ) : null}
        </div>
      ),
    },
    ...roles.map((role) => ({
      title: (
        <div className="flex items-center justify-between gap-2">
          <span>{roleLabel(role.name)}</span>
          {canManage ? (
            <Tooltip title={isDirty(role) ? "Save this role" : "No changes"}>
              <Button
                size="small"
                type="link"
                icon={<SaveOutlined />}
                disabled={!isDirty(role)}
                loading={savingRoleId === role.id}
                onClick={() => void saveRole(role)}
              />
            </Tooltip>
          ) : null}
        </div>
      ),
      key: role.id,
      align: "center" as const,
      width: 160,
      render: (_: unknown, permission: PermissionItem) => {
        const checked = (drafts[role.id] ?? role.permissions).includes(
          permission.name,
        );
        const disabled =
          !canManage ||
          isProtected(role, permission.name) ||
          savingRoleId === role.id;

        return (
          <Tooltip
            title={
              isProtected(role, permission.name)
                ? "The Admin role must keep this permission."
                : undefined
            }
          >
            <Checkbox
              checked={checked}
              disabled={disabled}
              onChange={(event) =>
                toggle(role.id, permission.name, event.target.checked)
              }
            />
          </Tooltip>
        );
      },
    })),
  ];

  return (
    <div>
      <PageHeader
        title="Roles & permissions"
        extra={
          <Space>
            {!canManage ? <Tag color="default">Read only</Tag> : null}
            <Button
              icon={<ReloadOutlined />}
              loading={rolesQuery.loading || permissionsQuery.loading}
              onClick={() => {
                rolesQuery.refetch();
                permissionsQuery.refetch();
              }}
            >
              Refresh
            </Button>
          </Space>
        }
      />
      <Card variant="outlined" styles={{ body: { padding: 16 } }}>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Input
            allowClear
            prefix={<SearchOutlined className="text-slate-400" />}
            placeholder="Search permissions..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full sm:max-w-xs"
          />
          <span className="text-slate-500">
            {rows.length} of {permissions.length} permissions
          </span>
        </div>
        <Table<PermissionItem>
          rowKey="id"
          columns={columns}
          dataSource={rows}
          loading={rolesQuery.loading}
          pagination={{
            pageSize: 15,
            showSizeChanger: true,
            showTotal: (total) => `${total} permissions`,
          }}
          locale={{
            emptyText: <Empty description="No permissions returned" />,
          }}
          scroll={{ x: "max-content" }}
          sticky={{ offsetHeader: 64 }}
        ></Table>
      </Card>
    </div>
  );
}
