export const MAX_EMPLOYEE_DOCUMENT_BYTES = 10 * 1024 * 1024;
export const PDF_ACCEPT = "application/pdf,.pdf";

export interface UploadCandidate {
  name: string;
  size: number;
  type: string;
}

export function isPdfFile(
  file: Pick<UploadCandidate, "name" | "type">,
): boolean {
  if (file.type === "application/pdf") return true;
  if (file.type === "") return /\.pdf$/i.test(file.name);
  return false;
}

export function validateEmployeeDocumentFile(
  file: UploadCandidate,
): string | null {
  if (!isPdfFile(file)) return "Only PDF files are supported.";
  if (file.size <= 0) return "The selected file is empty.";
  if (file.size > MAX_EMPLOYEE_DOCUMENT_BYTES) {
    return "The maximum file size is 10 MB.";
  }
  return null;
}
