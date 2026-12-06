import {
  Button,
  Empty,
  Form,
  Input,
  message,
  Modal,
  Popconfirm,
  Space,
  Table,
  Tooltip,
  type TableColumnsType,
} from "antd";
import { useAuth } from "../auth/AuthContext";
import type { Permission } from "../lib/permissions";
import type { LookupItem, LookupApi, LookupPayload } from "../types/api";
import { useEffect, useMemo, useState } from "react";
import { useApiQuery } from "../hooks/useApiQuery";
import { getApiErrorMessage } from "../lib/errors";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { PageHeader } from "./PageHeader";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../lib/queryKeys";

interface LookupResourcePageProps {
  title: string;
  itemLabel: string;
  resource: string;
  api: LookupApi;
  managePermission: Permission;
  nameMaxLength?: number;
  descriptionMaxLength?: number;
}

interface LookupFormValues {
  name: string;
  description?: string;
}

export function LookupResourcePage({
  title,
  itemLabel,
  resource,
  api,
  managePermission,
  nameMaxLength = 50,
  descriptionMaxLength = 2000,
}: LookupResourcePageProps) {
  const { can } = useAuth();
  const queryClient = useQueryClient();
  const [form] = Form.useForm<LookupFormValues>();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<LookupItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const canManage = can(managePermission);
  const query = useApiQuery(
    queryKeys.lookup(resource),
    (signal) => api.list(signal),
    { staleTime: 30_000 },
  );

  useEffect(() => {
    if (query.error) {
      message.error(query.error);
    }
  }, [query.error, message]);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    const data = query.data ?? [];
    return data.filter(
      (item) =>
        item.name?.toLowerCase().includes(term) ||
        item.description?.toLowerCase().includes(term),
    );
  }, [query.data, search]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (item: LookupItem) => {
    setEditing(item);
    setModalOpen(true);
  };

  async function handleSubmit(values: LookupFormValues) {
    const payload: LookupPayload = {
      name: values.name.trim(),
      description: values.description?.trim()
        ? values.description.trim()
        : null,
    };

    setSaving(true);

    try {
      if (editing?.id) {
        await api.update(editing.id, payload);
        message.success(`${capitlize(itemLabel)} updated`);
      } else {
        await api.create(payload);
        message.success(`${capitlize(itemLabel)} created`);
      }
      setModalOpen(false);
      void queryClient.invalidateQueries({ queryKey: queryKeys.lookups });
    } catch (error) {
      message.error(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: LookupItem) {
    if (!item.id) return;
    setDeletingId(item.id);

    try {
      await api.remove(item.id);
      message.success(`${capitlize(itemLabel)} deleted`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.lookups });
    } catch (error) {
      message.error(getApiErrorMessage(error));
    } finally {
      setDeletingId(null);
    }
  }

  const columns: TableColumnsType<LookupItem> = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      sorter: (a, b) => (a.name ?? "").localeCompare(b.name ?? ""),
      render: (value: string | undefined) => (
        <div>
          <span>{value ?? "-"}</span>
        </div>
      ),
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      render: (value: string | null | undefined) => (
        <span>{value?.trim() ? value : "-"}</span>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 140,
      render: (_, record) =>
        canManage ? (
          <Space size="small">
            <Tooltip title="Edit">
              <Button
                size="small"
                type="text"
                aria-label={`Edit ${record.name ?? itemLabel}`}
                icon={<EditOutlined />}
                onClick={() => openEdit(record)}
              />
            </Tooltip>
            <Popconfirm
              title={`Delete this ${itemLabel}?`}
              description="This cannot be undone."
              okText="Delete"
              okButtonProps={{ danger: true }}
              onConfirm={() => handleDelete(record)}
            >
              <Button
                size="small"
                type="text"
                danger
                icon={<DeleteOutlined />}
                loading={deletingId === record.id}
                aria-label={`Delete ${record.name ?? itemLabel}?`}
              />
            </Popconfirm>
          </Space>
        ) : (
          <span>Read only</span> // For testing only, to be removed
        ),
    },
  ];

  return (
    <div>
      <PageHeader
        title={title}
        extra={
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={query.refetch}
              loading={query.loading}
            >
              Refresh
            </Button>
            {canManage ? (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={openCreate}
              >
                New {itemLabel}
              </Button>
            ) : null}
          </Space>
        }
      />

      <div className="rounded-2xl border border-slate-200 p-4">
        <Input
          allowClear
          prefix={<SearchOutlined className="text-slate-400" />}
          placeholder={`Search ${title.toLowerCase()}...`}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="mb-4 max-w-sm"
        />

        <Table<LookupItem>
          rowKey="id"
          dataSource={rows}
          columns={columns}
          loading={query.loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `${total} ${itemLabel}s`,
          }}
          locale={{
            emptyText: <Empty description={`No ${title.toLowerCase()} yet`} />,
          }}
          scroll={{ x: 640 }}
        />
      </div>

      <Modal
        open={modalOpen}
        title={`${editing ? "Edit" : "New"} ${itemLabel}`}
        okText={editing ? "Save changes" : `Create ${itemLabel}`}
        confirmLoading={saving}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        destroyOnHidden
      >
        <Form<LookupFormValues>
          key={editing?.id ?? "create"}
          form={form}
          layout="vertical"
          preserve={false}
          requiredMark="optional"
          initialValues={{
            name: editing?.name ?? "",
            description: editing?.description ?? "",
          }}
          onFinish={handleSubmit}
        >
          <FormRow
            nameMaxLength={nameMaxLength}
            descriptionMaxLength={descriptionMaxLength}
          />
        </Form>
      </Modal>
    </div>
  );
}

function FormRow({
  nameMaxLength,
  descriptionMaxLength,
}: {
  nameMaxLength: number;
  descriptionMaxLength: number;
}) {
  return (
    <>
      <Form.Item
        label="Name"
        name="name"
        rules={[
          { required: true, whitespace: true, message: "Name is required" },
          {
            max: nameMaxLength,
            message: `Maximum ${nameMaxLength} characters`,
          },
        ]}
      >
        <Input maxLength={nameMaxLength} showCount />
        {/* might remove show count in future*/}
      </Form.Item>

      <Form.Item
        label="Description"
        name="description"
        // rules={[
        //   {
        //     required: true,
        //     whitespace: true,
        //     message: "Description is required",
        //   },
        //   {
        //     max: descriptionMaxLength,
        //     message: `Maximum ${descriptionMaxLength} charactres`,
        //   },
        // ]}
      >
        <Input.TextArea
          autoSize={{ minRows: 3, maxRows: 6 }}
          maxLength={descriptionMaxLength}
          showCount
        />
      </Form.Item>
    </>
  );
}

function capitlize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
