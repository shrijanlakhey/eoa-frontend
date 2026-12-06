import {
  Button,
  DatePicker,
  Drawer,
  Form,
  Input,
  message,
  Select,
  Space,
} from "antd";
import type {
  CreateEmployeeRequest,
  Employee,
  UpdateEmployeeRequest,
} from "../../types/api";
import type { Dayjs } from "dayjs";
import { useState } from "react";
import { useLookups } from "../../hooks/useLookups";
import { employeesApi } from "../../api/employees";
import { getApiErrorMessage } from "../../lib/errors";
import dayjs from "dayjs";

interface EmployeeFormDrawerProps {
  open: boolean;
  employee: Employee | null;
  onClose: () => void;
  onSaved: () => void;
}

interface EmployeeFormValues {
  firstName: string;
  lastName: string;
  phone: string;
  hireDate: Dayjs;
  departmentId: string;
  designationId: string;
  employmentTypeId: string;
}

export function EmployeeFormDrawer({
  open,
  employee,
  onClose,
  onSaved,
}: EmployeeFormDrawerProps) {
  const [form] = Form.useForm<EmployeeFormValues>();
  const [saving, setSaving] = useState(false);
  const lookups = useLookups(open);

  async function handleFinish(values: EmployeeFormValues) {
    const normalized = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      phone: values.phone.trim(),
      hireDate: values.hireDate.format("YYYY-MM-DD"),
      departmentId: values.departmentId,
      designationId: values.designationId,
      employmentTypeId: values.employmentTypeId,
    };

    setSaving(true);
    try {
      if (employee?.id) {
        const payload: UpdateEmployeeRequest = normalized;
        await employeesApi.update(employee.id, payload);
        message.success("Employee updated");
      } else {
        const payload: CreateEmployeeRequest = normalized;
        await employeesApi.create(payload);
        message.success("Employee created");
      }
      onSaved();
      onClose();
    } catch (error) {
      message.error(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open={open}
      size={560}
      title={employee ? "Edit employee" : "New employee"}
      onClose={onClose}
      destroyOnHidden
      extra={
        <Space>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="primary" loading={saving} onClick={() => form.submit()}>
            {employee ? "Save changes" : "Create employee"}
          </Button>
        </Space>
      }
    >
      <Form<EmployeeFormValues>
        key={employee?.id ?? "create"}
        form={form}
        layout="vertical"
        preserve={false}
        requiredMark="optional"
        onFinish={handleFinish}
        initialValues={{
          firstName: employee?.firstName ?? "",
          lastName: employee?.lastName ?? "",
          phone: employee?.phone ?? "",
          hireDate: employee?.hireDate ? dayjs(employee.hireDate) : undefined,
          userId: employee?.userId ?? "",
          departmentId: employee?.departmentId,
          designationId: employee?.designationId,
          employmentTypeId: employee?.employmentTypeId,
        }}
      >
        <div>
          <Form.Item
            label="First Name"
            name="firstName"
            rules={[
              { required: true, message: "First name is required" },
              { max: 100, message: "Maximum 100 characters" },
            ]}
          >
            <Input maxLength={100} />
          </Form.Item>

          <Form.Item
            label="Last Name"
            name="lastName"
            rules={[
              { required: true, message: "Last name is required" },
              { max: 100, message: "Maximum 100 characters" },
            ]}
          >
            <Input maxLength={100} />
          </Form.Item>

          <Form.Item
            label="Phone"
            name="phone"
            rules={[
              { required: true, message: "Phone number is required" },
              { max: 10, message: "Maximum 10 characters" },
            ]}
          >
            <Input maxLength={10} />
          </Form.Item>

          <Form.Item
            label="Hire date"
            name="hireDate"
            rules={[{ required: true, message: "Hire date is required" }]}
          >
            <DatePicker className="w-full" format="MMM D, YYYY" />
          </Form.Item>
        </div>

        <div>
          <Form.Item
            label="Department"
            name="departmentId"
            rules={[{ required: true, message: "Select a department" }]}
          >
            <Select
              loading={lookups.loading}
              options={lookups.departments.map((item) => ({
                value: item.id!,
                label: item.name ?? "(unnamed)",
              }))}
              showSearch={{ optionFilterProp: "label" }}
              notFoundContent={
                lookups.partial ? "Not available for your role" : undefined
              }
            />
          </Form.Item>

          <Form.Item
            label="Designation"
            name="designationId"
            rules={[{ required: true, message: "Select a designation" }]}
          >
            <Select
              loading={lookups.loading}
              options={lookups.designations.map((item) => ({
                value: item.id!,
                label: item.name ?? "(unnamed)",
              }))}
              showSearch={{ optionFilterProp: "label" }}
              notFoundContent={
                lookups.partial ? "Not available for your role" : undefined
              }
            />
          </Form.Item>

          <Form.Item
            label="Employment type"
            name="employmentTypeId"
            rules={[{ required: true, message: "Select an employment type" }]}
          >
            <Select
              loading={lookups.loading}
              showSearch={{ optionFilterProp: "label" }}
              options={lookups.employmentTypes.map((item) => ({
                value: item.id!,
                label: item.name ?? "(unnamed)",
              }))}
              notFoundContent={
                lookups.partial ? "Not available for your role" : undefined
              }
            />
          </Form.Item>
          {/* Logic for binding user and employee needs to be added */}
        </div>
      </Form>
    </Drawer>
  );
}
