import { useNavigate, useParams } from "react-router";
import { useAuth } from "../../auth/AuthContext";
import { useState } from "react";
import { useApiQuery } from "../../hooks/useApiQuery";
import { employeesApi } from "../../api/employees";
import {
  Alert,
  Avatar,
  Button,
  Card,
  Descriptions,
  Result,
  Skeleton,
  Space,
  Tag,
} from "antd";
import { EditOutlined, LeftOutlined, PhoneOutlined } from "@ant-design/icons";
import { formatDate, fullName, initials } from "../../lib/format";
import { Can } from "../../components/Can";
import { EmployeeFormDrawer } from "./EmployeeFormDrawer";
import { EmployeeDocumentsSection } from "../documents/EmployeeDocumentsSection";
import { EmployeeAccountCard } from "./EmployeeAccountCard";
import { queryKeys } from "../../lib/queryKeys";
import { getApiErrorStatus } from "../../lib/errors";

export default function EmployeeDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { can } = useAuth();
  const [editing, setEditing] = useState(false);

  const query = useApiQuery(
    queryKeys.employee(id ?? ""),
    (signal) => employeesApi.get(id!, signal),
    {
      enabled: Boolean(id),
    },
  );

  const employee = query.data;
  const notFound = getApiErrorStatus(query.rawError) === 404;

  if (query.loading && !employee) {
    return (
      <Card variant="outlined">
        <Skeleton active avatar paragraph={{ rows: 6 }} />
      </Card>
    );
  }

  if (query.isError || !employee) {
    if (notFound) {
      return (
        <Result
          status="404"
          title="Employee not found"
          subTitle="This emoployee may have been deleted or the link is incorrect."
          extra={
            <Button type="primary" onClick={() => navigate("/employees")}>
              Back to employees
            </Button>
          }
        />
      );
    }

    return (
      <Result
        status="error"
        title="Couldn't load this employee"
        subTitle={
          query.error ?? "The server did not return the employee record."
        }
        extra={
          <Space>
            <Button
              type="primary"
              onClick={query.refetch}
              loading={query.loading}
            >
              Try again
            </Button>
            <Button onClick={() => navigate("/employees")}>
              Back to employees
            </Button>
          </Space>
        }
      />
    );
  }

  if (!employee) {
    return (
      <Result
        status="404"
        title="Employee not found"
        subTitle="This emoployee may have been deleted or the link is incorrect."
        extra={
          <Button type="primary" onClick={() => navigate("/employees")}>
            Back to employees
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <Space className="p-4">
        <Button
          type="primary"
          icon={<LeftOutlined />}
          onClick={() => navigate("/employees")}
        >
          Employees
        </Button>
      </Space>

      <Card variant="outlined" className="mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar size={64} style={{ background: "#f56a00", fontSize: 24 }}>
              {initials(employee.firstName, employee.lastName)}
            </Avatar>
            <div>
              <h2 className="m-0 text-xl font-semibold text-slate-900">
                {fullName(employee.firstName, employee.lastName)}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <span className="flex items-center gap-1">
                  <PhoneOutlined /> {employee.phone ?? "-"}
                </span>
                {/* <span className="flex items-center gap-1">
                  <MailOutlined />
                  {employee.userId
                    ? `user ${employee.userId.slice(0, 8)}...`
                    : "not linked"}
                </span> */}
              </div>
            </div>
          </div>

          <Can permission="employees.update">
            <Button icon={<EditOutlined />} onClick={() => setEditing(true)}>
              Edit employee
            </Button>
          </Can>
        </div>

        {query.isError ? (
          <Alert
            className="mt-4"
            type="error"
            showIcon
            title="Couldn't refresh employee"
            description={query.error ?? undefined}
            action={
              <Button
                size="small"
                onClick={query.refetch}
                loading={query.loading}
              >
                Retry
              </Button>
            }
          />
        ) : null}
      </Card>

      <Card
        variant="outlined"
        title="Details"
        className="mb-6"
        styles={{ body: { paddingTop: 16 } }}
      >
        <Descriptions
          layout="vertical"
          column={{ xs: 1, sm: 2, lg: 3 }}
          items={[
            {
              key: "department",
              label: "Department",
              children: (
                <Tag color="blue">{employee.departmentName ?? "-"}</Tag>
              ),
            },
            {
              key: "designation",
              label: "Designation",
              children: employee.designationName ?? "-",
            },
            {
              key: "employmentType",
              label: "Employment type",
              children: employee.employmentTypeName ? (
                <Tag color="cyan">{employee.employmentTypeName}</Tag>
              ) : (
                "-"
              ),
            },
            {
              key: "hireDate",
              label: "Hire date",
              children: formatDate(employee.hireDate),
            },
            {
              key: "userId",
              label: "Linked user",
              children: employee.userId ? (
                <span className="font-mono text-xs">{employee.userId}</span>
              ) : (
                "Not linked"
              ),
            },
            // {
            //   key: "id",
            //   label: "Record id",
            //   children: <span className="font-mono text-xs">{employee.id}</span>,
            // },
          ]}
        />
      </Card>

      <EmployeeAccountCard employee={employee} />

      {can("documents.read") && employee.id ? (
        <EmployeeDocumentsSection employeeId={employee.id} />
      ) : null}

      <EmployeeFormDrawer
        open={editing}
        employee={employee}
        onClose={() => setEditing(false)}
        onSaved={query.refetch}
      />
    </div>
  );
}
