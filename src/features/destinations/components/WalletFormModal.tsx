import { ChevronDown } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createWallet, FALLBACK_ACCENTS, updateWallet } from "@/api/endpoints/destinations";
import type { WalletFull } from "@/api/endpoints/destinations";
import { useAccentColors, useCategories } from "@/api/hooks/destinations";
import { Field, inputClass } from "@/components/shared/FormField";
import { SelectField } from "@/components/shared/SelectField";
import { accentOf, capitalize, newRulePath } from "@/features/destinations/utils/wallet-theme";
import { getErrorCode, getErrorMessage } from "@/lib/errors";
import { nairaToKobo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { pick, text } from "@/lib/pick";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateDestinations } from "@/api/hooks/destinations";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Modal, MODAL_TITLE_ID, ModalButton } from "@/components/shared/Modal";
import { useState } from "react";

const parseNaira = (s: string) => Number(s.replace(/[^\d.]/g, ""));

const schema = z
  .object({
    name: z.string().trim().min(1, "Enter a wallet name").max(60, "Keep it under 60 characters"),
    categoryId: z.string().min(1, "Select a category"),
    accentColor: z.string().min(1),
    noTarget: z.boolean(),
    target: z.string(),
  })
  .superRefine((v, ctx) => {
    if (!v.noTarget && !(parseNaira(v.target) > 0)) {
      ctx.addIssue({ code: "custom", path: ["target"], message: "Enter a target amount or tick &ldquo;No Targeted Amount&rdquo;" });
    }
  });
type Values = z.infer<typeof schema>;

function friendlyError(err: unknown): string {
  const code = getErrorCode(err);
  if (code === "WALLET_NAME_TAKEN") return "You already have a wallet with that name.";
  if (code === "INVALID_CATEGORY") return "That category isn't valid. Pick another.";
  return getErrorMessage(err);
}

interface Props {
  wallet?: WalletFull;
  onClose: () => void;
}

export function WalletFormModal({ wallet, onClose }: Props) {
  const editing = !!wallet;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const categories = useCategories();
  const accents = useAccentColors();
  const [serverError, setServerError] = useState<string | null>(null);
  const action = useRef<"save" | "rule">("save");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: wallet?.name ?? "",
      categoryId: wallet?.categoryId ?? "",
      accentColor: wallet?.accentColor ?? "green",
      noTarget: wallet ? wallet.target === null : false,
      target: wallet?.target ? String(wallet.target / 100) : "",
    },
  });
  const noTarget = watch("noTarget");
  const accent = watch("accentColor");

  const mutation = useMutation({
    mutationFn: (p: Parameters<typeof createWallet>[0]) => (wallet ? updateWallet(wallet.id, p) : createWallet(p)),
    onSuccess: (data) => {
      invalidateDestinations(queryClient);
      onClose();
      if (!editing && action.current === "rule") {
        const id = text(pick(data, "wallet") ?? data, "id");
        if (id) navigate(newRulePath("wallet", id));
      }
    },
    onError: (err) => setServerError(friendlyError(err)),
  });

  return (
    <Modal open onClose={onClose} size="sm" className="max-w-[680px]">
      <h2 id={MODAL_TITLE_ID} className="px-6 pb-6 pt-8 text-center text-xl font-semibold text-slate-900">
        {editing ? "Edit Wallet" : "Create New Wallet"}
      </h2>
      <form
        noValidate
        onSubmit={handleSubmit((v) => {
          setServerError(null);
          mutation.mutate({
            name: v.name.trim(),
            categoryId: v.categoryId,
            accentColor: v.accentColor,
            targetAmount: v.noTarget ? null : nairaToKobo(parseNaira(v.target)),
          });
        })}
      >
        <div className="grid gap-x-4 gap-y-5 px-6 pb-6 sm:grid-cols-2">
          <Field label="Wallet Name *" placeholder="e.g Children school fees" maxLength={60} autoComplete="off" error={errors.name?.message} {...register("name")} />
          <SelectField label="Select Category" error={errors.categoryId?.message} {...register("categoryId")}>
            <option value="" disabled>{categories.isPending ? "Loading&hellip;" : "Select category"}</option>
            {categories.data?.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </SelectField>

          <div>
            <Field
              label="Budget Target Amount (&naira;)"
              inputMode="decimal"
              placeholder="e.g &naira;1,500,000"
              disabled={noTarget}
              error={errors.target?.message}
              {...register("target")}
            />
            <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-slate-700">
              <input type="checkbox" className="size-4 rounded accent-brand" {...register("noTarget")} />
              No Targeted Amount
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="wallet-accent" className="text-[13px] font-medium text-slate-800">
              Accent Color
            </label>
            <div className="relative">
              <span aria-hidden="true" className={cn("absolute left-4 top-1/2 size-5 -translate-y-1/2 rounded-full", accentOf(accent).dot)} />
              <select id="wallet-accent" className={cn(inputClass, "appearance-none pl-12 pr-11")} {...register("accentColor")}>
                {(accents.data ?? FALLBACK_ACCENTS).map((a) => (
                  <option key={a} value={a}>{capitalize(a)}</option>
                ))}
              </select>
              <ChevronDown size={20} aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {serverError && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">{serverError}</p>
          )}
        </div>

        <div className="grid gap-4 border-t border-slate-100 px-6 py-5 sm:grid-cols-2">
          {editing ? (
            <>
              <ModalButton variant="outline" type="button" onClick={onClose}>Cancel</ModalButton>
              <ModalButton type="submit" loading={mutation.isPending}>Save changes</ModalButton>
            </>
          ) : (
            <>
              <ModalButton variant="outline" type="submit" disabled={mutation.isPending} onClick={() => (action.current = "save")}>Save</ModalButton>
              <ModalButton type="submit" loading={mutation.isPending} onClick={() => (action.current = "rule")}>Create Rule</ModalButton>
            </>
          )}
        </div>
      </form>
    </Modal>
  );
}