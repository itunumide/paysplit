import { ErrorScreen } from "@/components/shared/ErrorScreen";

export default function NotFoundPage({ compact }: { compact?: boolean }) {
  return (
    <ErrorScreen
      code="404"
      title="Page not found"
      message="The page you're looking for doesn't exist, was moved, or the link is incorrect."
      compact={compact}
    />
  );
}