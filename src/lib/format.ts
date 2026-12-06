import dayjs from "dayjs";

export function formatDate(value: string | null | undefined): string {
  if (!value) return "-";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("MMM D, YYYY") : "-";
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "-";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("MMM DD, YYYY \u00B7 HH:mm") : "-";
}

export function initials(
  firstName: string | undefined,
  lastName: string | undefined,
): string {
  return `${firstName?.charAt(0)}${lastName?.charAt(0)}`.toUpperCase();
}

export function fullName(
  firstName: string | undefined,
  lastName: string | undefined,
): string {
  return (
    [firstName, lastName].filter(Boolean).join(" ").trim() || "Unnamed Employee"
  );
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}
