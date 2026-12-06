import { departmentsApi } from "../../api/lookups";
import { LookupResourcePage } from "../../components/LookupResourcePage";

export default function DepartmentsPage() {
  return (
    <LookupResourcePage
      title="Departments"
      itemLabel="department"
      resource="departments"
      api={departmentsApi}
      managePermission="departments.manage"
    />
  );
}
