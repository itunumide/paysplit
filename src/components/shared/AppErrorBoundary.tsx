import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { ErrorScreen } from "@/components/shared/ErrorScreen";

interface State {
  error: Error | null;
}

/** Last line of defence for errors outside the router (providers, main.tsx). Route errors use `errorElement`. */
export class AppErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <ErrorScreen
          code="Oops"
          title="Something went wrong"
          message="PaySplit hit an unexpected problem. Reload the page to continue."
          showRetry
          details={import.meta.env.DEV ? this.state.error.stack : undefined}
        />
      );
    }
    return this.props.children;
  }
}