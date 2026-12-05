import { Check } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createBeneficiary, updateBeneficiary } from "@/api/endpoints/destinations";
import type { BeneficiaryItem } from "@/api/endpoints/destinations";
import { useBanks, useCategories, useResolveAccount } from "@/api/hooks/destinations";
import { Field } from "@/components/shared/FormField";
import { SelectField } from "@/components/shared/SelectField";
import { newRulePath } from "@/features/destinations/utils/wallet-theme";
import { getErrorCode, getErrorMessage } from "@/lib/errors";
import { pick, text } from "@/lib/pick";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateDestinations } from "@/api/hooks/destinations";
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Modal, MODAL_TITLE_ID, ModalButton } from "@/components/shared/Modal";

const schema = z.object({
  bankCode: z.string().min(1, "Select a bank"),
  accountNumber: z.string().regex(/^\d{10}$/, "Enter the 10-digit account number"),
  categoryId: z.string().min(1, "Select a category"),
  narration: z.string().max(100, "Keep it under 100 characters"),
  paused: z.boolean(),
});
const editSchema = schema.partial({ bankCode: true, accountNumber: true });
type Values = z.infer<typeof schema>;
type EditValues = z.infer<typeof editSchema>;

function friendlyError(err: unknown): string {
  const code = getErrorCode(err);
  if (code === "BENEFICIARY_EXISTS") return "You've already added this account.";
  if (code === "ACCOUNT_NOT_FOUND") return "We couldn't find that account. Check the bank and number.";
  if (code === "UNKNOWN_BANK") return "That bank isn't supported.";
  if (code === "INVALID_CATEGORY") return "That category isn't valid. Pick another.";
  return getErrorMessage(err);
}

interface Props {
  beneficiary?: BeneficiaryItem;
  onClose: () => void;
}

export function BeneficiaryFormModal({ beneficiary, onClose }: Props) {
  const editing = !!beneficiary;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const banks = useBanks();
  const categories = useCategories();
  const [serverError, setServerError] = useState<string | null>(null);
  const action = useRef<"save" | "rule">("save");

  const form = useForm<Values | EditValues>({
    resolver: zodResolver(editing ? editSchema : schema),
    defaultValues: {
      bankCode: "",
      accountNumber: "",
      categoryId: beneficiary?.categoryId ?? "",
      narration: beneficiary?.narration ?? "",
      paused: beneficiary?.status === "paused",
    },
  });

  const bankCode = form.watch("bankCode") ?? "";
  const accountNumber = form.watch("accountNumber") ?? "";
  const resolve = useResolveAccount(editing ? "" : bankCode, accountNumber);

  const mutation = useMutation({
    mutationFn: (v: Values | EditValues) =>
      beneficiary
        ? updateBeneficiary(beneficiary.id, {
            categoryId: v.categoryId,
            narration: v.narration?.trim() || null,
            status: v.paused ? "paused" : "active",
          })
        : createBeneficiary({
            bankCode: v.bankCode!,
            accountNumber: v.accountNumber!,
            categoryId: v.categoryId!,
            narration: v.narration?.trim() || undefined,
          }),
    onSuccess: (data) => {
      invalidateDestinations(queryClient);
      onClose();
      if (!editing && action.current === "rule") {
        const id = text(pick(data, "beneficiary") ?? data, "id");
        if (id) navigate(newRulePath("beneficiary", id));
      }
    },
    onError: (err) => setServerError(friendlyError(err)),
  });

  const canSubmit = editing || resolve.isSuccess;

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      const data = await mutation.mutateAsync(values);
      invalidateDestinations(queryClient);
      onClose();
      if (!editing && action.current === "rule") {
        const id = text(pick(data, "beneficiary") ?? data, "id");
        if (id) navigate(newRulePath("beneficiary", id));
      }
    } catch (err) {
      setServerError(friendlyError(err));
    }
  });

  return (
    <Modal open onClose={onClose} size="sm" className="max-w-[680px]">
      <h2 id={MODAL_TITLE_ID} className="px-6 pb-6 pt-8 text-center text-xl font-semibold text-slate-900">
        {editing ? `Edit ${beneficiary.name}` : "Add Recipient/Beneficiary"}
      </h2>
      <form noValidate onSubmit={handleSubmit}>
        <div className="grid gap-x-4 gap-y-5 px-6 pb-6 sm:grid-cols-2">
          {editing ? (
            <div className="rounded-xl bg-slate-50 p-4 text-sm sm:col-span-2">
              <p className="font-semibold text-slate-900">{beneficiary.name}</p>
              <p className="text-slate-500">{beneficiary.bankName} &middot; {beneficiary.accountMasked}</p>
              <p className="mt-1 text-xs text-slate-500">
                Bank details can&rsquo;t be changed. Add a new beneficiary to use a different account.
              </p>
            </div>
          ) : (
            <>
              <div className="sm:col-span-2">
                <SelectField label="Bank Name *" error={form.formState.errors.bankCode?.message} {...form.register("bankCode")}>
                  <option value="" disabled>
                    {banks.isPending ? "Loading banks&hellip;" : "e.g Access bank"}
                  </option>
                  {banks.data?.map((b) => (
                    <option key={b.code} value={b.code}>
                      {b.name}
                    </option>
                  ))}
                </SelectField>
                {banks.isError && (
                  <p role="alert" className="mt-2 text-xs text-red-600">
                    Couldn&rsquo;t load banks. Please try again shortly.
                  </p>
                )}
              </div>
              <div>
                <Field
                  label="Account Number (10 Digits)"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="e.g 1234567898"
                  autoComplete="off"
                  error={form.formState.errors.accountNumber?.message}
                  {...form.register("accountNumber")}
                />
                <p className="mt-2 min-h-5 text-sm" aria-live="polite">
                  {resolve.isFetching && <span className="text-slate-500">Verifying account&hellip;</span>}
                  {resolve.isSuccess && (
                    <span className="flex items-center gap-1.5 font-medium text-green-600">
                      {resolve.data.accountName}
                      <span className="grid size-4 place-items-center rounded-full bg-green-600 text-white">
                        <Check size={10} strokeWidth={4} aria-hidden="true" />
                      </span>
                    </span>
                  )}
                  {resolve.isError && (
                    <span role="alert" className="text-red-600">{friendlyError(resolve.error)}</span>
                  )}
                </p>
              </div>
            </>
          )}

          <SelectField label="Select Category" error={form.formState.errors.categoryId?.message} {...form.register("categoryId")}>
            <option value="" disabled>
              {categories.isPending ? "Loading&hellip;" : "Select category"}
            </option>
            {categories.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </SelectField>

          <div className="sm:col-span-2">
            <Field
              label="Payment Narration / Reference Note (optional)"
              placeholder="e.g., payment for rent"
              maxLength={100}
              error={form.formState.errors.narration?.message}
              {...form.register("narration")}
            />
          </div>

          {editing && (
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 sm:col-span-2">
              <input type="checkbox" className="size-4 rounded accent-brand" {...form.register("paused")} />
              Pause this beneficiary (splits will skip it)
            </label>
          )}
          {serverError && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">
              {serverError}
            </p>
          )}
        </div>

        <div className="grid gap-4 border-t border-slate-100 px-6 py-5 sm:grid-cols-2">
          {editing ? (
            <>
              <ModalButton variant="outline" type="button" onClick={onClose}>
                Cancel
              </ModalButton>
              <ModalButton type="submit" loading={mutation.isPending}>
                Save changes
              </ModalButton>
            </>
          ) : (
            <>
              <ModalButton
                variant="outline"
                type="submit"
                disabled={!canSubmit || mutation.isPending}
                onClick={() => {
                  action.current = "save";
                }}
              >
                Save
              </ModalButton>
              <ModalButton
                type="submit"
                disabled={!canSubmit}
                loading={mutation.isPending}
                onClick={() => {
                  action.current = "rule";
                }}
              >
                Create Rule
              </ModalButton>
            </>
          )}
        </div>
      </form>
    </Modal>
  );
}