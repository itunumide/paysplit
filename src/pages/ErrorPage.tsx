import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { ErrorScreen } from "@/components/shared/ErrorScreen";
import NotFoundPage from "@/pages/NotFoundPage";

/** Used as `errorElement`: catches 404s and anything thrown while rendering a route. */
export default function ErrorPage({ compact }: { compact?: boolean }) {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) return <NotFoundPage compact={compact} />;
    if (error.status === 401 || error.status === 403) {
      return (
        <ErrorScreen
          code={String(error.status)}
          title="Access denied"
          message="You don't have permission to view this page. Sign in with the right account and try again."
          compact={compact}
        />
      );
    }
    if (error.status >= 500) {
      return (
        <ErrorScreen
          code={String(error.status)}
          title="Server error"
          message="Something went wrong on our side. Please try again in a few moments."
          compact={compact}
          showRetry
        />
      );
    }
    return (
      <ErrorScreen
        code={String(error.status)}
        title={error.statusText || "Something went wrong"}
        message="We couldn't complete that request."
        compact={compact}
        showRetry
      />
    );
  }

  const details = import.meta.env.DEV
    ? error instanceof Error
      ? `${error.message}\n\n${error.stack ?? ""}`
      : String(error)
    : undefined;

  return (
    <ErrorScreen
      code="Oops"
      title="Something went wrong"
      message="An unexpected error occurred. Your data is safe. Try again, or head back to a page that works."
      compact={compact}
      showRetry
      details={details}
    />
  );
}