import { Alert, Modal, Typography } from "antd";

export function TemporaryPasswordModal({
  open,
  password,
  onClose,
}: {
  open: boolean;
  password: string | null;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      title="Temporary password"
      onCancel={onClose}
      onOk={onClose}
      okText="Done"
      cancelButtonProps={{ style: { display: "none" } }}
    >
      <Alert
        type="warning"
        showIcon
        className="mb-3"
        title="Copy this now"
        description="It will not be shown again. The user should change it after signing in."
      />
      <Typography.Paragraph
        copyable={{ text: password ?? "" }}
        className="mb-0!"
      >
        <code className="rounded bg-slate-100 px-2 py-1 text-base">
          {password}
        </code>
      </Typography.Paragraph>
    </Modal>
  );
}
