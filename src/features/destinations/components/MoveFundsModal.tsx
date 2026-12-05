import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { moveWalletFunds } from "@/api/endpoints/destinations";
import { invalidateDestinations } from "@/api/hooks/destinations";
import { Field } from "@/components/shared/FormField";
import { Modal, MODAL_TITLE_ID, ModalButton } from "@/components/shared/Modal";
import { getErrorCode, getErrorMessage } from "@/lib/errors";
import { formatNaira, nairaToKobo } from "@/lib/format";

const parseNaira = (s: string) => Number(s.replace(/[^\d.]/g, ""));

export function MoveFundsModal({ wallet, onClose }: { wallet: { id: string; name: string; balance: number }; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, watch, setValue, setError, formState: { errors } } = useForm<{ amount: string }>({ defaultValues: { amount: "" } });
  const amount = parseNaira(watch("amount") ?? "");

  const mutation = useMutation({
    mutationFn: (kobo: number) => moveWalletFunds(wallet.id, kobo),
    onSuccess: () => {
      invalidateDestinations(queryClient);
      onClose();
    },
    onError: (err) =>
      setServerError(getErrorCode(err) === "INSUFFICIENT_BALANCE" ? "The wallet doesn't have enough available balance." : getErrorMessage(err)),
  });

  return (
    <Modal open onClose={onClose} size="sm">
      <div className="px-6 pb-4 pt-8">
        <h2 id={MODAL_TITLE_ID} className="text-xl font-semibold text-slate-900">Move to Salary Account</h2>
        <p className="mt-1 text-sm text-slate-500">Send money from this wallet back to your salary account.</p>
      </div>
      <form
        noValidate
        onSubmit={handleSubmit((v) => {
          setServerError(null);
          const n = parseNaira(v.amount);
          if (!(n > 0)) return setError("amount", { message: "Enter an amount" });
          if (nairaToKobo(n) > wallet.balance) return setError("amount", { message: `You can move up to ${formatNaira(wallet.balance)}` });
          mutation.mutate(nairaToKobo(n));
        })}
      >
        <div className="space-y-4 px-6 pb-5">
          <dl className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">From</dt><dd className="font-semibold text-slate-900">{wallet.name}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Available</dt><dd className="font-semibold text-slate-900">{formatNaira(wallet.balance)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">To</dt><dd className="font-semibold text-slate-900">Your salary account</dd></div>
          </dl>
          <Field label="Amount (&naira;)" inputMode="decimal" placeholder="e.g 50,000" autoComplete="off" error={errors.amount?.message} {...register("amount")} />
          <button type="button" onClick={() => setValue("amount", String(wallet.balance / 100))} className="text-xs font-medium text-brand hover:underline">
            Move everything
          </button>
          {amount > 0 && (
            <p className="text-sm text-slate-700" aria-live="polite">
              You&rsquo;re moving <strong>{formatNaira(nairaToKobo(amount))}</strong> to your salary account.
            </p>
          )}
          {serverError && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p>}
        </div>
        <div className="grid grid-cols-2 gap-4 border-t border-slate-100 px-6 py-5">
          <ModalButton variant="outline" type="button" onClick={onClose}>Cancel</ModalButton>
          <ModalButton type="submit" loading={mutation.isPending}>Confirm move</ModalButton>
        </div>
      </form>
    </Modal>
  );
}