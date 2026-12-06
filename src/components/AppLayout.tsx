import {
  message,
  Avatar,
  Button,
  Dropdown,
  Layout,
  Menu,
  Tooltip,
  type MenuProps,
} from "antd";
import type { Permission } from "../lib/permissions";
import { useMemo, useState, type ReactNode } from "react";
import { useAuth } from "../auth/AuthContext";
import { Outlet, useLocation, useNavigate } from "react-router";
import {
  ApartmentOutlined,
  DatabaseOutlined,
  HomeOutlined,
  IdcardOutlined,
  LogoutOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  SolutionOutlined,
  TeamOutlined,
  UserOutlined,
  UserSwitchOutlined,
} from "@ant-design/icons";

const { Header, Sider, Content } = Layout;

type MenuItems = NonNullable<MenuProps["items"]>;

interface NavLeaf {
  key: string;
  label: string;
  icon: ReactNode;
  permission: Permission;
}

type NavNode = {
  type: "submenu";
  key: string;
  label: string;
  icon: ReactNode;
  children: NavLeaf[];
};

// const LEAVE_MODULE_ENABLED = false;

const DASHBOARD_ITEM: NavLeaf = {
  key: "/dashboard",
  label: "Dashboard",
  icon: <HomeOutlined />,
  permission: "employees.read",
};

const ORGANIZATION_NODES: NavLeaf[] = [
  {
    key: "/employees",
    label: "Employees",
    icon: <TeamOutlined />,
    permission: "employees.read",
  },
  {
    key: "/departments",
    label: "Departments",
    icon: <ApartmentOutlined />,
    permission: "departments.read",
  },
  {
    key: "/designations",
    label: "Designations",
    icon: <IdcardOutlined />,
    permission: "designations.read",
  },
  {
    key: "/employment-types",
    label: "Employment types",
    icon: <UserSwitchOutlined />,
    permission: "employment-types.read",
  },
];

// const LEAVE_NODES: NavLeaf[] = [
//   {
//     key:"/leave/requests"
//   }

// ];

const ACCESS_NODES: NavLeaf[] = [
  {
    key: "/users",
    label: "User accounts",
    icon: <SolutionOutlined />,
    permission: "users.read", // to be changed
  },
  {
    key: "/roles",
    label: "Roles & permissions",
    icon: <SafetyCertificateOutlined />,
    permission: "roles.manage", // to be changed
  },
];

const NAV_NODES: NavNode[] = [
  {
    type: "submenu",
    key: "organization",
    icon: <DatabaseOutlined />,
    label: "Organization",
    children: ORGANIZATION_NODES,
  },
  {
    type: "submenu",
    key: "access",
    label: "Access Management",
    icon: <SettingOutlined />,
    children: ACCESS_NODES,
  },
];

export default function AppLayout() {
  const { user, logout, can } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const menuItems = useMemo<MenuItems>(() => {
    const items: MenuItems = [];

    if (can(DASHBOARD_ITEM.permission)) {
      items.push({
        key: DASHBOARD_ITEM.key,
        icon: DASHBOARD_ITEM.icon,
        label: DASHBOARD_ITEM.label,
      });
    }

    for (const node of NAV_NODES) {
      const children = node.children
        .filter((leaf) => can(leaf.permission))
        .map((leaf) => ({
          key: leaf.key,
          icon: leaf.icon,
          label: leaf.label,
        }));

      if (children.length === 0) continue;

      items.push({
        key: node.key,
        icon: node.icon,
        label: node.label,
        children,
      });
    }
    return items;
  }, [can]);

  const leafKeys = useMemo(
    () => NAV_NODES.flatMap((node) => node.children.map((leaf) => leaf.key)),
    [],
  );

  // const selectedKey =
  //   NAV_ITEMS.find(
  //     (item) =>
  //       location.pathname === item.key ||
  //       location.pathname.startsWith(`${item.key}/`),
  //   )?.key ?? "/dashboard";

  const selectedKey = useMemo(() => {
    const match = leafKeys
      .filter(
        (key) =>
          location.pathname === key || location.pathname.startsWith(`${key}/`),
      )
      .sort((a, b) => b.length - a.length)[0];

    return match ?? "/dashboard";
  }, [leafKeys, location.pathname]);

  // const activeTitle =
  //   NAV_ITEMS.find((item) => item.key === selectedKey)?.label ?? "Workspace";

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logout();
      message.success("Signed out");
      navigate("/login", { replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  const avatarLabel = user?.email?.charAt(0).toUpperCase() ?? "?";

  return (
    <Layout className="min-h-screen">
      <Sider
        theme="dark"
        collapsible
        collapsed={collapsed}
        breakpoint="lg"
        onCollapse={(value) => setCollapsed(value)}
        onBreakpoint={(broken) => setCollapsed(broken)}
        width={248}
        collapsedWidth={72}
        style={{
          background: "#001529",
          position: "sticky",
          top: 0,
          height: "100vh",
        }}
      >
        <div
          className="flex h-16 items-center justify-center px-4"
          style={{
            position: "sticky",
            top: 0,
            zIndex: 1,
            width: "100%",
            background: "#001529",
          }}
        >
          <h1 className="text-xl font-semibold text-white">EOA</h1>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          items={menuItems}
          selectedKeys={[selectedKey]}
          defaultOpenKeys={["access"]}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>

      <Layout>
        <Header
          className="flex items-center justify-between gap-4 border-b border-slate-200 px-4 md:px-6"
          style={{ position: "sticky", top: 0, zIndex: 1, width: "100%" }}
        >
          <div>
            <span className="hidden text-sm font-medium text-slate-600 sm:inline">
              {/* {activeTitle} */}
            </span>
          </div>
          <div>
            <Dropdown
              trigger={["click"]}
              menu={{
                items: [
                  {
                    key: "identity",
                    label: (
                      <div>
                        <p>{user?.email}</p>
                      </div>
                    ),
                    disabled: true,
                  },
                  { type: "divider" },
                  {
                    key: "logout",
                    danger: true,
                    icon: <LogoutOutlined />,
                    label: "Signout",
                    onClick: () => void handleSignOut(),
                  },
                ],
              }}
            >
              <Button type="text" loading={signingOut}>
                <span>
                  <Avatar
                    size="small"
                    icon={<UserOutlined />}
                    style={{ backgroundColor: "#7265e6" }}
                  >
                    {avatarLabel}
                  </Avatar>
                </span>
                <Tooltip title="Account">
                  <span className="text-white">{user?.email}</span>
                </Tooltip>
              </Button>
            </Dropdown>
          </div>
        </Header>
        <Content>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
