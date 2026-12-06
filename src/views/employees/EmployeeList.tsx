import { useNavigate } from "react-router";
import { useAuth } from "../../auth/AuthContext";
import { useApiQuery } from "../../hooks/useApiQuery";
import { employeesApi } from "../../api/employees";
import { useLookups } from "../../hooks/useLookups";
import { useEffect, useMemo, useState } from "react";
import type { Employee } from "../../types/api";
import {
  Avatar,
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
  type TableColumnsType,
} from "antd";
import { getApiErrorMessage } from "../../lib/errors";
import { formatDate, fullName, initials } from "../../lib/format";
import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { Can } from "../../components/Can";
import { PageHeader } from "../../components/PageHeader";
import { EmployeeFormDrawer } from "./EmployeeFormDrawer";
import { queryKeys } from "../../lib/queryKeys";

export default function EmployeeList() {
  const navigate = useNavigate();
  const { can } = useAuth();

  const query = useApiQuery(queryKeys.employees, (signal) =>
    employeesApi.list(signal),
  );
  const lookups = useLookups(can("departments.read"));

  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState<string | undefined>();
  const [designationId, setDesignationId] = useState<string | undefined>();
  const [employmentTypeId, setEmploymentTypeId] = useState<
    string | undefined
  >();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (query.error) {
      message.error(query.error);
    }
  }, [query.error, message]);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();

    return (query.data ?? []).filter((employee) => {
      const matchesTerm =
        !term ||
        [
          employee.firstName,
          employee.lastName,
          employee.phone,
          employee.departmentName,
          employee.designationName,
          employee.employmentTypeName,
        ].some((value) => value?.toLowerCase().includes(term));

      const matchesDepartment =
        !departmentId || employee.departmentId === departmentId;
      const matchesDesignation =
        !designationId || employee.designationId === designationId;
      const matchesType =
        !employmentTypeId || employee.employmentTypeId === employmentTypeId;

      return (
        matchesTerm && matchesDepartment && matchesDesignation && matchesType
      );
    });
  }, [query.data, search, departmentId, designationId, employmentTypeId]);

  function openCreate() {
    setEditing(null);
    setDrawerOpen(true);
  }

  function openEdit(employee: Employee) {
    setEditing(employee);
    setDrawerOpen(true);
  }
  async function handleDelete(employee: Employee) {
    if (!employee.id) return;
    setDeletingId(employee.id);
    try {
      await employeesApi.remove(employee.id);
      message.success("Employee deleted");
      query.refetch();
    } catch (error) {
      message.error(getApiErrorMessage(error));
    } finally {
      setDeletingId(null);
    }
  }

  const columns: TableColumnsType<Employee> = [
    {
      title: "Employee",
      key: "employee",
      sorter: (a, b) =>
        fullName(a.firstName, a.lastName).localeCompare(
          fullName(b.firstName, b.lastName),
        ),
      render: (_, employee) => (
        <div>
          <Avatar style={{ background: "#f56a00" }}>
            {initials(employee.firstName, employee.lastName)}
          </Avatar>
          <div>
            <p>{fullName(employee.firstName, employee.lastName)}</p>
            <p>{employee.phone ?? "-"}</p>
          </div>
        </div>
      ),
    },
    {
      title: "Department",
      key: "departmentName",
      dataIndex: "departmentName",
      filters: lookups.departments.map((item) => ({
        text: item.name ?? "",
        value: item.name ?? "",
      })),
      onFilter: (value, employee) => employee.departmentName === value,
      render: (value: string | undefined) => (
        <Tag color="blue">{value ?? "-"}</Tag>
      ),
    },
    {
      title: "Designation",
      key: "designationName",
      dataIndex: "designationName",
      render: (value: string | undefined) => (
        <span className="text-slate-700">{value ?? "-"}</span>
      ),
    },
    {
      title: "Employment Type",
      key: "employmentTypeName",
      dataIndex: "employmentTypeName",
      render: (value: string | undefined) => (
        <Tag color="cyan">{value ?? "-"}</Tag>
      ),
    },
    {
      title: "Hire Date",
      key: "hireDate",
      dataIndex: "hireDate",
      sorter: (a, b) => (a.hireDate ?? "").localeCompare(b.hireDate ?? ""),
      render: (value: string | undefined) => (
        <span className="text-slate-600">{formatDate(value) ?? "-"}</span>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 160,
      align: "right",
      render: (_, employee) => (
        <Space size="small" onClick={(event) => event.stopPropagation()}>
          <Button
            size="small"
            type="text"
            icon={<EyeOutlined />}
            aria-label="View employee"
            onClick={() => navigate(`/employees/${employee.id}`)}
          />
          <Can permission="employees.update">
            <Button
              size="small"
              type="text"
              icon={<EditOutlined />}
              aria-label="Edit employee"
              onClick={() => openEdit(employee)}
            />
          </Can>
          <Can permission="employees.delete">
            <Popconfirm
              title="Delete this employee?"
              description="This cannot be undone"
              okText="Delete"
              okButtonProps={{ danger: true }}
              onConfirm={() => handleDelete(employee)}
            >
              <Button
                size="small"
                type="text"
                danger
                icon={<DeleteOutlined />}
                aria-label="Delete employee"
                loading={deletingId === employee.id}
              />
            </Popconfirm>
          </Can>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Employees"
        extra={
          <Space>
            <Button
              icon={<ReloadOutlined />}
              loading={query.loading}
              onClick={query.refetch}
            >
              Refresh
            </Button>

            <Can permission="employees.create">
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={openCreate}
              >
                New employee
              </Button>
            </Can>
          </Space>
        }
      />

      <Card
        variant="outlined"
        styles={{ body: { padding: 16 } }}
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
            placeholder="Search name, phone, department..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full sm:max-w-xs"
          />

          <Select
            allowClear
            placeholder="Department"
            className="w-full sm:w-44"
            value={departmentId}
            onChange={setDepartmentId}
            disabled={lookups.departments.length === 0}
            options={lookups.departments.map((item) => ({
              value: item.id,
              label: item.name,
            }))}
          />
          <Select
            allowClear
            placeholder="Designation"
            className="w-full sm:w-44"
            value={designationId}
            onChange={setDesignationId}
            disabled={lookups.designations.length === 0}
            options={lookups.designations.map((item) => ({
              value: item.id,
              label: item.name,
            }))}
          />
          <Select
            allowClear
            placeholder="Employment type"
            className="w-full sm:w-44"
            value={employmentTypeId}
            onChange={setEmploymentTypeId}
            disabled={lookups.employmentTypes.length === 0}
            options={lookups.employmentTypes.map((item) => ({
              value: item.id,
              label: item.name,
            }))}
          />
          <span className="text-slate-500">
            {rows.length} of {query.data?.length ?? 0}
          </span>
        </div>

        <Table<Employee>
          rowKey="id"
          columns={columns}
          dataSource={rows}
          loading={query.loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `${total} employees`,
          }}
          locale={{
            emptyText: <Empty description="No employees match your filters" />,
          }}
          scroll={{ x: 900 }}
          onRow={(employee) => ({
            onClick: () => navigate(`/employees/${employee.id}`),
            className: "cursor-pointer",
          })}
        />
      </Card>

      <EmployeeFormDrawer
        open={drawerOpen}
        employee={editing}
        onClose={() => setDrawerOpen(false)}
        onSaved={query.refetch}
      />
    </div>
  );
}
