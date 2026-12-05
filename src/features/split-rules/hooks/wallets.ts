import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getWallets } from "@/api/endpoints/dashboard";
import type { WalletItem } from "@/api/endpoints/dashboard";

export function useWallets(enabled = true) {
  return useQuery({
    queryKey: ["wallets"],
    queryFn: getWallets,
    enabled,
  });
}

export function useWalletOptions(enabled = true) {
  const { data, isLoading } = useWallets(enabled);
  const options = useMemo(
    () =>
      (data ?? []).map((w: WalletItem) => ({
        id: w.id,
        label: `${w.name} (current bal: ${formatNaira(w.balance)})`,
      })),
    [data]
  );
  return { options, isLoading };
}

function formatNaira(kobo: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(kobo / 100);
}