import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { z } from "zod";
import { saveKycProfile } from "@/api/endpoints/kyc";
import type { Country } from "@/api/endpoints/kyc";
import { getErrorMessage } from "@/lib/errors";
import { SelectField } from "@/components/shared/SelectField";
import { ModalButton } from "@/components/shared/Modal";
import { ErrorBanner, StepLayout } from "@/features/onboarding/KycLayout";

const schema = z.object({
  country: z.string().min(1, "Select your country"),
  dialCode: z.string(),
  phone: z.string().regex(/^[\d\s-]{7,15}$/, "Enter a valid phone number"),
});
type Values = z.infer<typeof schema>;

const FALLBACK: Country[] = [{ code: "NG", name: "Nigeria", dialCode: "+234" }];

export function ProfileStep({
  countries,
  onDone,
}: {
  countries: Country[];
  onDone: (country: Country) => void;
}) {
  const list = countries.length ? countries : FALLBACK;
  const initial = list.find((c) => c.code === "NG" || c.name === "Nigeria") ?? list[0];
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { country: initial.code, dialCode: initial.dialCode, phone: "" },
  });

  const countryCode = watch("country");
  useEffect(() => {
    const c = list.find((x) => x.code === countryCode);
    if (c?.dialCode) setValue("dialCode", c.dialCode);
  }, [countryCode, list, setValue]);

  const dialCodes = [...new Set(list.map((c) => c.dialCode).filter(Boolean))];

  const mutation = useMutation({
    mutationFn: saveKycProfile,
    onError: (err) => setServerError(getErrorMessage(err)),
  });

  const onSubmit = handleSubmit((v) => {
    setServerError(null);
    const national = v.phone.replace(/[\s-]/g, "").replace(/^0+/, "");
    const selected = list.find((c) => c.code === v.country) ?? initial;
    mutation.mutate(
      { countryCode: v.country, phoneNumber: `${v.dialCode}${national}` },
      { onSuccess: () => onDone(selected) }
    );
  });

  return (
    <StepLayout
      title="Profile Basics"
      subtitle="Select your operating region and default currency for salary processing."
      onSubmit={onSubmit}
      footer={
        <ModalButton type="submit" loading={mutation.isPending}>
          Continue
        </ModalButton>
      }
    >
      <SelectField label="Country" error={errors.country?.message} {...register("country")}>
        {list.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </SelectField>

      <div className="flex flex-col gap-2">
        <label htmlFor="kyc-phone" className="text-[13px] font-medium text-slate-800">
          Mobile Phone Number
        </label>
        <div
          aria-invalid={!!errors.phone}
          className="flex rounded-xl border border-slate-200 bg-white transition focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/15 aria-[invalid=true]:border-red-500"
        >
          <div className="relative border-r border-slate-200">
            <select
              aria-label="Dial code"
              className="h-14 appearance-none rounded-l-xl bg-transparent pl-4 pr-9 text-[15px] text-slate-900 outline-none"
              {...register("dialCode")}
            >
              {dialCodes.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
          </div>
          <input
            id="kyc-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="803 456 7890"
            aria-describedby={errors.phone ? "kyc-phone-error" : undefined}
            className="h-14 min-w-0 flex-1 rounded-r-xl bg-transparent px-4 text-[15px] text-slate-900 outline-none placeholder:text-slate-400"
            {...register("phone")}
          />
        </div>
        {errors.phone && (
          <p id="kyc-phone-error" role="alert" className="text-xs text-red-600">
            {errors.phone.message}
          </p>
        )}
      </div>
      <ErrorBanner message={serverError} />
    </StepLayout>
  );
}
