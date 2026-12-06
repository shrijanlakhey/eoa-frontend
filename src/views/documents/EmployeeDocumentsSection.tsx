import {
  Alert,
  Button,
  Card,
  Empty,
  Form,
  Input,
  Listy,
  message,
  Popconfirm,
  Space,
  Spin,
  Tag,
  Typography,
  Upload,
  type UploadFile,
} from "antd";
import { useAuth } from "../../auth/AuthContext";
import { useApiQuery } from "../../hooks/useApiQuery";
import { documentsApi } from "../../api/documents";
import { useState } from "react";
import { getApiErrorMessage } from "../../lib/errors";
import type { EmployeeDocument } from "../../types/api";
import {
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  InboxOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { formatFileSize } from "../../lib/format";
import { queryKeys } from "../../lib/queryKeys";
import { PDF_ACCEPT, validateEmployeeDocumentFile } from "../../lib/upload";

const MAX_FILE_BYTES = 10 * 1024 * 1024;

export function EmployeeDocumentsSection({
  employeeId,
}: {
  employeeId: string;
}) {
  const { can } = useAuth();
  const [renameForm] = Form.useForm<{ documentName: string }>();

  const query = useApiQuery(queryKeys.documents(employeeId), (signal) =>
    documentsApi.list(employeeId, signal),
  );

  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [documentName, setDocumentName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<EmployeeDocument | null>(null);
  const [renamingSaving, setRenamingSaving] = useState(false);

  async function handleUpload() {
    if (!pendingFile) return;

    const validationError = validateEmployeeDocumentFile(pendingFile);
    if (validationError) {
      message.error(validationError);
      return;
    }

    setUploading(true);
    try {
      await documentsApi.upload(employeeId, pendingFile, documentName);
      message.success("Document uploaded");
      setPendingFile(null);
      setDocumentName("");
      query.refetch();
    } catch (error) {
      message.error(getApiErrorMessage(error));
    } finally {
      setUploading(false);
    }
  }

  async function handleDownload(document: EmployeeDocument) {
    if (!document.id) return;
    setDownloadingId(document.id);
    try {
      const response = await documentsApi.download(employeeId, document.id);
      const url = URL.createObjectURL(response.data);
      const link = window.document.createElement("a");
      link.href = url;
      link.download =
        extractFileName(response.headers["content-disposition"]) ??
        document.documentName ??
        "document";
      window.document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      message.error(getApiErrorMessage(error));
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleDelete(document: EmployeeDocument) {
    if (!document.id) return;
    try {
      await documentsApi.remove(employeeId, document.id);
      message.success("Document deleted");
      query.refetch();
    } catch (error) {
      message.error(getApiErrorMessage(error));
    }
  }

  async function handleRename(values: { documentName: string }) {
    if (!renaming?.id) return;
    setRenamingSaving(true);
    try {
      await documentsApi.rename(
        employeeId,
        renaming.id,
        values.documentName.trim(),
      );
      message.success("Document renamed");
      setRenaming(null);
      query.refetch();
    } catch (error) {
      message.error(getApiErrorMessage(error));
    } finally {
      setRenamingSaving(false);
    }
  }

  const documents = query.data ?? [];
  const showErrorState = query.isError && documents.length === 0;

  return (
    <Card
      variant="outlined"
      title="Documents"
      extra={
        showErrorState ? (
          <Tag color="red">Unavailable</Tag>
        ) : (
          <Tag>{documents.length} file(s)</Tag>
        )
      }
      styles={{ body: { padding: 16 } }}
    >
      {can("documents.create") ? (
        <div className="mb-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <Upload.Dragger
            multiple={false}
            showUploadList={false}
            maxCount={1}
            accept={PDF_ACCEPT}
            beforeUpload={(file) => {
              const validationError = validateEmployeeDocumentFile(file);
              if (validationError) {
                message.error(validationError);
                return Upload.LIST_IGNORE;
              }
              setPendingFile(file);
              return Upload.LIST_IGNORE;
            }}
            onRemove={() => setPendingFile(null)}
          >
            <p className="ant-upload-drag-icon m-0">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text m-0">
              Click or drag a file to attach
            </p>
            <p className="ant-upload-hint m-0 text-xs">
              Upload PDFs only (up tp 10 MB)
            </p>
          </Upload.Dragger>

          {pendingFile ? (
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="min-w-0 flex-1">
                <p className="m-0 truncate text-sm font-medium text-slate-800">
                  {pendingFile.name}{" "}
                  <span className="font-normal text-slate-400">
                    ({formatFileSize(pendingFile.size)})
                  </span>
                </p>
                <Input
                  className="mt-2"
                  value={documentName}
                  onChange={(event) => setDocumentName(event.target.value)}
                  maxLength={200}
                />
              </div>

              <Space>
                <Button onClick={() => setPendingFile(null)}>Clear</Button>
                <Button
                  type="primary"
                  icon={<UploadOutlined />}
                  loading={uploading}
                  onClick={handleUpload}
                >
                  Upload
                </Button>
              </Space>
            </div>
          ) : null}
        </div>
      ) : null}

      <Spin spinning={query.loading}>
        {/* {documents.length === 0 ? (
          <Empty className="mt-5" description="No documents attached yet" />
        ) : (
          <Listy<EmployeeDocument>
            items={documents}
            rowKey="id"
            itemRender={(document) => (
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-4 py-3 last:border-b-0">
                <div className="min-w-0">
                  <Typography.Text className="text-slate-800!">
                    {document.documentName ?? "Untitled document"}
                  </Typography.Text>
                  <div>{document.id ?? "-"}</div>
                </div>
                <Space size={4}>
                  <Button
                    size="small"
                    type="text"
                    icon={<DownloadOutlined />}
                    loading={downloadingId === document.id}
                    onClick={() => handleDownload(document)}
                    aria-label="Download document"
                  />
                  {can("documents.update") ? (
                    <Button
                      size="small"
                      type="text"
                      icon={<EditOutlined />}
                      onClick={() => {
                        setRenaming(document);
                        renameForm.setFieldsValue({
                          documentName: document.documentName ?? "",
                        });
                      }}
                      aria-label="Rename document"
                    />
                  ) : null}
                  {can("documents.delete") ? (
                    <Popconfirm
                      title="Delete this document?"
                      description={`This cannot be undone.`}
                      okText="Delete"
                      okButtonProps={{ danger: true }}
                      onConfirm={() => handleDelete(document)}
                    >
                      <Button
                        size="small"
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        aria-label="Delete document"
                      />
                    </Popconfirm>
                  ) : null}
                </Space>
              </div>
            )}
          />
        )} */}
        {showErrorState ? (
          <Alert
            type="error"
            showIcon
            title="Couldn;t load documents"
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
      </Spin>
    </Card>
  );
}

function extractFileName(header: unknown): string | null {
  if (typeof header !== "string") return null;

  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(header);

  if (encoded?.[1]) {
    try {
      return decodeURIComponent(encoded[1]);
    } catch {
      return encoded[1];
    }
  }

  const plain = /filename="?([^";]+)"?/i.exec(header);
  return plain?.[1] ?? null;
}
