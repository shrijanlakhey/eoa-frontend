import { employmentTypesApi } from "../../api/lookups";
import { LookupResourcePage } from "../../components/LookupResourcePage";

export default function EmploymentTypesPage() {
  return (
    <LookupResourcePage
      title="Employment Types"
      itemLabel="employment type"
      resource="employment-types"
      api={employmentTypesApi}
      managePermission="employment-types.manage"
    />
  );
}
