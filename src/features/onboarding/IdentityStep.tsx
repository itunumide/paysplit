import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { verifyInternationalIdentity, verifyNigeriaIdentity } from "@/api/endpoints/kyc";
import { getErrorMessage } from "@/lib/errors";
import { cn } from "@/lib/utils";
import { inputClass } from "@/components/shared/FormField";
import { SelectField } from "@/components/shared/SelectField";
import { ModalButton } from "@/components/shared/Modal";
import { ErrorBanner, StepLayout } from "@/features/onboarding/KycLayout";

type Region = "nigeria" | "international";
type Method = "bvn" | "nin";

const MAX_BYTES = 2 * 1024 * 1024;

function identityError(err: unknown): string {
  if (isAxiosError(err)) {
    if (err.response?.status === 429) return "You've reached today's attempt limit. Please try again tomorrow.";
    if (err.response?.status === 503) return "The verification provider is unavailable. Please try again shortly.";
  }
  return getErrorMessage(err);
}

function validateImage(file: File): string | null {
  if (!["image/png", "image/jpeg"].includes(file.type)) return "Use a PNG or JPG image.";
  if (file.size > MAX_BYTES) return "The image must be 2MB or smaller.";
  return null;
}

function RegionCard({
  checked,
  onSelect,
  title,
  sub,
}: {
  checked: boolean;
  onSelect: () => void;
  title: string;
  sub: string;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start justify-between rounded-xl border px-4 py-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand",
        checked ? "border-slate-900 bg-white" : "border-slate-200 bg-slate-50 hover:border-slate-300"
      )}
    >
      <span>
        <span className="block text-[13px] font-medium text-slate-900">{title}</span>
        <span className="block text-xs text-slate-400">{sub}</span>
      </span>
      <input type="radio" name="region" checked={checked} onChange={onSelect} className="sr-only" />
      <span
        aria-hidden="true"
        className={cn("grid size-5 place-items-center rounded-full border", checked ? "border-slate-900" : "border-slate-300")}
      >
        {checked && <span className="size-2.5 rounded-full bg-slate-900" />}
      </span>
    </label>
  );
}

function FileInput({
  id,
  label,
  onPick,
  error,
}: {
  id: string;
  label: string;
  onPick: (file: File | null) => void;
  error?: string | null;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[13px] font-medium text-slate-800">
        {label}
      </label>
      <input
        id={id}
        type="file"
        accept="image/png,image/jpeg"
        aria-invalid={!!error}
        onChange={(e) => onPick(e.target.files?.[0] ?? null)}
        className="w-full rounded-xl border border-slate-200 bg-white p-2 text-sm text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-800 aria-[invalid=true]:border-red-500"
      />
      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function IdentityStep({
  defaultRegion,
  onDone,
}: {
  defaultRegion: Region;
  onDone: (label: string) => void;
}) {
  const [region, setRegion] = useState<Region>(defaultRegion);
  const [method, setMethod] = useState<Method>("bvn");
  const [idNumber, setIdNumber] = useState("");
  const [docType, setDocType] = useState<"passport" | "drivers_license">("passport");
  const [front, setFront] = useState<File | null>(null);
  const [back, setBack] = useState<File | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [frontError, setFrontError] = useState<string | null>(null);
  const [backError, setBackError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const nigeria = useMutation({
    mutationFn: verifyNigeriaIdentity,
    onSuccess: () => onDone(method.toUpperCase()),
    onError: (err) => setServerError(identityError(err)),
  });
  const international = useMutation({
    mutationFn: verifyInternationalIdentity,
    onSuccess: () => onDone("ID document"),
    onError: (err) => setServerError(identityError(err)),
  });

  const pick = (setFile: (f: File | null) => void, setErr: (e: string | null) => void) => (file: File | null) => {
    setFile(file);
    setErr(file ? validateImage(file) : null);
  };

  function submit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    if (region === "nigeria") {
      if (!/^\d{11}$/.test(idNumber)) {
        setFieldError(`Enter your 11-digit ${method.toUpperCase()}`);
        return;
      }
      setFieldError(null);
      nigeria.mutate({ method, idNumber });
      return;
    }
    if (!front) return setFrontError("Upload the front of your document.");
    if (frontError || backError) return;
    const form = new FormData();
    form.append("documentType", docType);
    form.append("front", front);
    if (back) form.append("back", back);
    international.mutate(form);
  }

  const pending = nigeria.isPending || international.isPending;
  const hint =
    method === "bvn"
      ? "Dial *565*0# on your registered mobile number to check your BVN."
      : "Dial *346# on your registered mobile number to retrieve your NIN.";

  return (
    <StepLayout
      title="Select Verification Region"
      subtitle="Provide government identification credentials corresponding to your country."
      onSubmit={submit}
      footer={
        <ModalButton type="submit" loading={pending}>
          {region === "nigeria" ? `Verify ${method.toUpperCase()}` : "Verify document"}
        </ModalButton>
      }
    >
      <div role="radiogroup" aria-label="Verification region" className="grid gap-3 sm:grid-cols-2">
        <RegionCard checked={region === "nigeria"} onSelect={() => setRegion("nigeria")} title="Nigeria Identity" sub="BVN + NIN" />
        <RegionCard checked={region === "international"} onSelect={() => setRegion("international")} title="International ID" sub="Passport / Driver's License" />
      </div>

      {region === "nigeria" ? (
        <>
          <div className="flex flex-col gap-2">
            <span id="method-label" className="text-[13px] font-medium text-slate-800">
              Select Identity Verification Method <span aria-hidden="true">*</span>
            </span>
            <div role="radiogroup" aria-labelledby="method-label" className="flex gap-1.5">
              {(["bvn", "nin"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={method === m}
                  onClick={() => {
                    setMethod(m);
                    setIdNumber("");
                    setFieldError(null);
                  }}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-brand",
                    method === m ? "bg-slate-200 font-medium text-slate-900" : "bg-slate-100 text-slate-400 hover:text-slate-600"
                  )}
                >
                  {m === "bvn" ? "Bank Verification Number (BVN)" : "National ID (NIN)"}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <input
              value={idNumber}
              onChange={(e) => setIdNumber(e.target.value.replace(/\D/g, "").slice(0, 11))}
              inputMode="numeric"
              autoComplete="off"
              placeholder="e.g., 22234918239"
              aria-label={method === "bvn" ? "BVN" : "NIN"}
              aria-invalid={!!fieldError}
              aria-describedby="id-hint"
              className={inputClass}
            />
            {fieldError && (
              <p role="alert" className="text-xs text-red-600">
                {fieldError}
              </p>
            )}
            <p id="id-hint" className="text-xs text-slate-500">
              {hint} Your identifier is strictly encrypted and transmitted via secure TLS to the approved verification provider. It is never logged in plaintext.
            </p>
          </div>
        </>
      ) : (
        <>
          <SelectField label="Document type" value={docType} onChange={(e) => setDocType(e.target.value as typeof docType)}>
            <option value="passport">Passport</option>
            <option value="drivers_license">Driver&rsquo;s license</option>
          </SelectField>
          <FileInput id="doc-front" label="Front of document *" onPick={pick(setFront, setFrontError)} error={frontError} />
          <FileInput id="doc-back" label="Back of document (if it has one)" onPick={pick(setBack, setBackError)} error={backError} />
          <p className="text-xs text-slate-500">PNG or JPG, up to 2MB each.</p>
        </>
      )}
      <ErrorBanner message={serverError} />
    </StepLayout>
  );
}
