import { isAxiosError } from "axios";

interface ApiErrorBody {
  message?: string | string[];
  code?: string;
}

export function getErrorCode(error: unknown): string | undefined {
  if (!isAxiosError<ApiErrorBody>(error)) return undefined;
  return error.response?.data?.code;
}

export function getErrorMessage(error: unknown): string {
  if (isAxiosError<ApiErrorBody>(error)) {
    const msg = error.response?.data?.message;
    if (Array.isArray(msg)) return msg.join(", ");
    if (msg) return msg;
    if (!error.response) return "Network error. Check your connection.";
  }
  return "Something went wrong. Please try again.";
}
