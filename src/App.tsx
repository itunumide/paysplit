import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom"
import { router } from "@/routes/index"
import { AppErrorBoundary } from "@/components/shared/AppErrorBoundary"
import { Toaster } from "@/components/ui/sonner"

const queryClient = new QueryClient();

export default function App() {
  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster />
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}
