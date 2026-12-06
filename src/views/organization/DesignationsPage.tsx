import { designationsApi } from "../../api/lookups";
import { LookupResourcePage } from "../../components/LookupResourcePage";

export default function DesignationsPage() {
  return (
    <LookupResourcePage
      title="Designations"
      itemLabel="designation"
      resource="designations"
      api={designationsApi}
      managePermission="designations.manage"
    />
  );
}
