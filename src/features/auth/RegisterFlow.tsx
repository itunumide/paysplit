import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import type { z } from "zod";
import {
  pickToken,
  resendEmailCode,
  setPassword,
  signup,
  verifyEmail,
} from "@/api/endpoints/auth";
import type { AuthResponse } from "@/api/endpoints/auth";
import { getErrorMessage } from "@/lib/errors";
import { useAuthStore } from "@/store/auth.store";
import { Field, PasswordField } from "@/components/shared/FormField";
import { OtpInput } from "@/components/shared/OtpInput";
import { ModalButton, ModalHeader } from "@/components/shared/Modal";
import {
  setPasswordSchema,
  signupSchema,
  verifyCodeSchema,
} from "@/features/auth/auth.schema";

function ErrorBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {message}
    </p>
  );
}

function Footer({ children }: { children: ReactNode }) {
  return <div className="border-t border-border px-6 pb-6 pt-5">{children}</div>;
}

export type SignupValues = z.infer<typeof signupSchema>;

export function RegisterForm({
  onSwitchToLogin,
  onSuccess,
}: {
  onSwitchToLogin: () => void;
  onSuccess: (values: SignupValues) => void;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupValues>({ resolver: zodResolver(signupSchema) });

  const mutation = useMutation({
    mutationFn: signup,
    onSuccess: (_data, vars) => onSuccess(vars),
    onError: (err) =>
      setServerError(
        isAxiosError(err) && err.response?.status === 409
          ? "An account with this email already exists. Try signing in."
          : getErrorMessage(err)
      ),
  });

  return (
    <>
      <ModalHeader title="Create an account" subtitle="Enter your email to create account" />
      <form
        noValidate
        onSubmit={handleSubmit((v) => {
          setServerError(null);
          mutation.mutate(v);
        })}
      >
        <div className="space-y-4 px-6 pb-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="First Name"
              autoComplete="given-name"
              placeholder="Enter first name"
              error={errors.firstName?.message}
              {...register("firstName")}
            />
            <Field
              label="Last Name"
              autoComplete="family-name"
              placeholder="Enter last name"
              error={errors.lastName?.message}
              {...register("lastName")}
            />
          </div>
          <Field
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            error={errors.email?.message}
            {...register("email")}
          />
          <ErrorBanner message={serverError} />
        </div>
        <Footer>
          <ModalButton type="submit" loading={mutation.isPending}>
            Confirm
          </ModalButton>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="font-medium text-primary underline underline-offset-2"
            >
              Sign in
            </button>
          </p>
        </Footer>
      </form>
    </>
  );
}

export function VerifyForm({
  email,
  onVerified,
}: {
  email: string;
  onVerified: (setupToken: string) => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const verify = useMutation({
    mutationFn: verifyEmail,
    onSuccess: (data) => onVerified(data.setupToken),
    onError: (err) =>
      setError(
        isAxiosError(err) && err.response?.status === 401
          ? "That code is invalid or has expired. Request a new one."
          : getErrorMessage(err)
      ),
  });

  const resend = useMutation({
    mutationFn: () => resendEmailCode(email),
    onSuccess: (data) => {
      setCooldown(data?.resendAvailableInSeconds ?? 60);
      setCode("");
      setError(null);
    },
    onError: (err) => setError(getErrorMessage(err)),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!verifyCodeSchema.safeParse({ code }).success) {
      setError("Enter the 6-digit code");
      return;
    }
    setError(null);
    verify.mutate({ email, code });
  };

  return (
    <>
      <ModalHeader title="Please check your email" subtitle={`We\u2019ve sent a code to ${email}`} />
      <form noValidate onSubmit={submit} className="px-6 pb-6 pt-3">
        <OtpInput
          value={code}
          onChange={(v) => {
            setCode(v);
            setError(null);
          }}
          invalid={!!error}
          describedBy={error ? "otp-error" : undefined}
          disabled={verify.isPending}
        />
        {error && (
          <p id="otp-error" role="alert" className="mt-3 text-center text-sm text-destructive">
            {error}
          </p>
        )}
        <p className="mt-4 text-center text-[13px] text-muted-foreground" aria-live="polite">
          Didn&rsquo;t get a code?{" "}
          <button
            type="button"
            onClick={() => resend.mutate()}
            disabled={cooldown > 0 || resend.isPending}
            className="text-foreground underline underline-offset-2 hover:text-primary disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
          >
            {cooldown > 0 ? `Resend in ${cooldown}s` : "Click to resend"}
          </button>
          .
        </p>
        <ModalButton type="submit" loading={verify.isPending} className="mt-4">
          Verify email
        </ModalButton>
      </form>
    </>
  );
}

export function PasswordForm({
  setupToken,
  onDone,
}: {
  setupToken: string;
  onDone: (res: AuthResponse) => void;
}) {
  const setAuth = useAuthStore((s) => s.setAuth);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof setPasswordSchema>>({ resolver: zodResolver(setPasswordSchema) });

  const mutation = useMutation({
    mutationFn: (v: { password: string; confirmPassword: string }) => setPassword(v, setupToken),
    onSuccess: (res) => {
      setAuth({
        token: pickToken(res),
        user: res.user ?? null,
        role: "user",
        onboarding: res.onboarding,
      });
      onDone(res);
    },
    onError: (err) => setServerError(getErrorMessage(err)),
  });

  return (
    <>
      <ModalHeader title="Create a password" subtitle="Secure your PaySplit account" />
      <form
        noValidate
        onSubmit={handleSubmit((v) => {
          setServerError(null);
          mutation.mutate(v);
        })}
      >
        <div className="space-y-4 px-6 pb-5">
          <PasswordField
            label="Password"
            autoComplete="new-password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register("password")}
          />
          <PasswordField
            label="Confirm password"
            autoComplete="new-password"
            placeholder="••••••••"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
          <p className="text-xs text-muted-foreground">
            At least 8 characters with an uppercase letter, a lowercase letter, a number and a special
            character.
          </p>
          <ErrorBanner message={serverError} />
        </div>
        <Footer>
          <ModalButton type="submit" loading={mutation.isPending}>
            Confirm
          </ModalButton>
        </Footer>
      </form>
    </>
  );
}
