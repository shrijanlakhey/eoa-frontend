import {
  ApartmentOutlined,
  IdcardOutlined,
  TeamOutlined,
  UserSwitchOutlined,
} from "@ant-design/icons";
import { employeesApi } from "../../api/employees";
import {
  departmentsApi,
  designationsApi,
  employmentTypesApi,
} from "../../api/lookups";
import { useAuth } from "../../auth/AuthContext";
import { useApiQuery } from "../../hooks/useApiQuery";
import { PageHeader } from "../../components/PageHeader";
import { Card, Col, Row, Statistic, Tag } from "antd";
import { ROLE_LABELS } from "../../lib/permissions";
import { Link } from "react-router";
import { queryKeys } from "../../lib/queryKeys";

export default function Dashboard() {
  const { user, can } = useAuth();

  const employees = useApiQuery(
    queryKeys.employees,
    (signal) => employeesApi.list(signal),
    {
      enabled: can("employees.read"),
    },
  );
  const departments = useApiQuery(
    queryKeys.departments,
    (signal) => departmentsApi.list(signal),
    {
      enabled: can("departments.read"),
    },
  );
  const designations = useApiQuery(
    queryKeys.designations,
    (signal) => designationsApi.list(signal),
    { enabled: can("designations.read") },
  );
  const employmentTypes = useApiQuery(
    queryKeys.employmentTypes,
    (signal) => employmentTypesApi.list(signal),
    { enabled: can("employment-types.read") },
  );

  const cards = [
    {
      key: "employees",
      label: "Employees",
      value: employees.data?.length,
      loading: employees.loading,
      icon: <TeamOutlined />,
      color: "#4f46e5",
      to: "/employees",
      visible: can("employees.read"),
    },
    {
      key: "departments",
      label: "Departments",
      value: departments.data?.length,
      loading: departments.loading,
      icon: <ApartmentOutlined />,
      color: "#0891b2",
      to: "/departments",
      visible: can("departments.read"),
    },
    {
      key: "designations",
      label: "Designations",
      value: designations.data?.length,
      loading: designations.loading,
      icon: <IdcardOutlined />,
      color: "#7c3aed",
      to: "/designations",
      visible: can("designations.read"),
    },
    {
      key: "employment-types",
      label: "Employment types",
      value: employmentTypes.data?.length,
      loading: employmentTypes.loading,
      icon: <UserSwitchOutlined />,
      color: "#059669",
      to: "/employment-types",
      visible: can("employment-types.read"),
    },
  ].filter((card) => card.visible);

  return (
    <div>
      <PageHeader
        title={`Welcome back${user ? `, ${user.email.split("@")[0]}` : ""}`}
      />

      <Card className="mb-6" variant="outlined">
        <div>
          <div>
            <p>Signed in as</p>
            <p>{user?.email}</p>
          </div>

          <div>
            {user?.roles.map((role) => (
              <Tag key={role} color={"geekblue"} className="m-0!">
                {ROLE_LABELS[role]}
              </Tag>
            ))}
          </div>
        </div>
      </Card>

      <Row gutter={[16, 16]}>
        {cards.map((card) => (
          <Col key={card.key} xs={24} sm={12} xl={6}>
            <Link to={card.to} className="block">
              <Card hoverable variant="outlined">
                <div>
                  <Statistic
                    title={card.label}
                    value={card.value ?? 0}
                    loading={card.loading}
                    styles={{ content: { fontSize: 28, fontWeight: 600 } }}
                  />
                  <span>{card.icon}</span>
                </div>
              </Card>
            </Link>
          </Col>
        ))}
      </Row>
    </div>
  );
}
