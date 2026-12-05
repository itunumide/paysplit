import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { adminPayIn } from "@/api/endpoints/admin";
import type { AdminUserRow } from "@/api/endpoints/admin";
import { Field } from "@/components/shared/FormField";
import { Modal, MODAL_TITLE_ID, ModalButton } from "@/components/shared/Modal";
import { getErrorMessage } from "@/lib/errors";
import { formatNaira, nairaToKobo } from "@/lib/format";

const parseNaira = (s: string) => Number(s.replace(/[^\d.]/g, ""));

/** Test salary pay-in. It only says "submitted": the real result arrives later via the provider's event flow. */
export function PayInModal({ user, onClose }: { user: AdminUserRow; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const { register, handleSubmit, watch, setError: setFieldError, formState: { errors } } = useForm<{ amount: string }>({
    defaultValues: { amount: user.salaryAmount ? String(user.salaryAmount / 100) : "" },
  });
  const amount = parseNaira(watch("amount") ?? "");

  const mutation = useMutation({
    mutationFn: (kobo: number) => adminPayIn(user.id, kobo),
    onSuccess: () => {
      setSubmitted(true);
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: (err) =>
      setError(
        isAxiosError(err) && err.response?.status === 404
          ? "This environment doesn't support admin pay-ins yet."
          : getErrorMessage(err)
      ),
  });

  return (
    <Modal open onClose={onClose} size="sm">
      <div className="px-6 pb-4 pt-8">
        <h2 id={MODAL_TITLE_ID} className="text-xl font-semibold text-slate-900">Pay salary to {user.name}</h2>
        <p className="mt-1 text-sm text-slate-500">
          This sends a test salary pay-in to the user&rsquo;s PaySplit salary account and runs their active split rules.
        </p>
      </div>

      {submitted ? (
        <>
          <div className="px-6 pb-5" role="status">
            <p className="rounded-xl bg-green-50 p-4 text-sm text-green-800">
              Pay-in of <strong>{formatNaira(nairaToKobo(amount))}</strong> submitted. It isn&rsquo;t confirmed yet: the split runs once the provider confirms the credit. Check the user&rsquo;s Transactions tab for the result.
            </p>
          </div>
          <div className="border-t border-slate-100 px-6 py-5">
            <ModalButton type="button" onClick={onClose}>Done</ModalButton>
          </div>
        </>
      ) : (
        <form
          noValidate
          onSubmit={handleSubmit((v) => {
            setError(null);
            const n = parseNaira(v.amount);
            if (!(n > 0)) return setFieldError("amount", { message: "Enter an amount" });
            mutation.mutate(nairaToKobo(n));
          })}
        >
          <div className="space-y-4 px-6 pb-5">
            <dl className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Employee</dt><dd className="font-semibold text-slate-900">{user.name}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Salary account</dt><dd className="font-semibold text-slate-900">{user.bankName || "-"} · {user.accountMasked}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Expected salary</dt><dd className="font-semibold text-slate-900">{user.salaryAmount ? formatNaira(user.salaryAmount) : "-"}</dd></div>
            </dl>
            <Field label="Amount (₦)" inputMode="decimal" autoComplete="off" error={errors.amount?.message} {...register("amount")} />
            {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4 border-t border-slate-100 px-6 py-5">
            <ModalButton variant="outline" type="button" onClick={onClose}>Cancel</ModalButton>
            <ModalButton type="submit" loading={mutation.isPending}>Pay salary</ModalButton>
          </div>
        </form>
      )}
    </Modal>
  );
}