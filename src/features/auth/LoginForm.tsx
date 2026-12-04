import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import type { z } from "zod";
import { login, pickToken } from "@/api/endpoints/auth";
import { getErrorCode, getErrorMessage } from "@/lib/errors";
import { useAuthStore } from "@/store/auth.store";
import { Field, PasswordField } from "@/components/shared/FormField";
import { ModalButton, ModalHeader } from "@/components/shared/Modal";
import { loginSchema } from "@/features/auth/auth.schema";

type Values = z.infer<typeof loginSchema>;

interface Props {
  onSwitchToRegister: () => void;
  onSetupIncomplete: (email: string) => void;
  onSuccess: () => void;
}

export function LoginForm({ onSwitchToRegister, onSetupIncomplete, onSuccess }: Props) {
  const setAuth = useAuthStore((s) => s.setAuth);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(loginSchema), defaultValues: { rememberMe: false } });

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (res, vars) => {
      setAuth({
        token: pickToken(res),
        user: res.user ?? { email: vars.email },
        role: "user",
        onboarding: res.onboarding,
      });
      onSuccess();
    },
    onError: (err, vars) => {
      if (getErrorCode(err) === "ACCOUNT_SETUP_INCOMPLETE") onSetupIncomplete(vars.email);
      else setServerError(getErrorMessage(err));
    },
  });

  return (
    <>
      <ModalHeader title="Welcome back!" subtitle="Please enter your details, to log in to your account" />
      <form
        noValidate
        onSubmit={handleSubmit((v) => {
          setServerError(null);
          mutation.mutate({ email: v.email, password: v.password, rememberMe: v.rememberMe ?? false });
        })}
      >
        <div className="space-y-4 px-6 pb-5">
          <Field
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            error={errors.email?.message}
            {...register("email")}
          />
          <PasswordField
            label="Password"
            autoComplete="current-password"
            placeholder="••••••"
            error={errors.password?.message}
            {...register("password")}
          />
          <div className="flex items-center justify-between text-[13px]">
            <label className="flex cursor-pointer items-center gap-2 text-muted-foreground">
              <input type="checkbox" className="size-4 rounded accent-primary" {...register("rememberMe")} />
              Remember for 30 days
            </label>
            <Link to="/forgot-password" className="text-primary hover:underline">
              Forgot password
            </Link>
          </div>
          {serverError && (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {serverError}
            </p>
          )}
        </div>
        <div className="border-t border-border px-6 pb-6 pt-5">
          <ModalButton type="submit" loading={mutation.isPending}>
            Confirm
          </ModalButton>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Don&rsquo;t have an account?{" "}
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="font-medium text-primary underline underline-offset-2"
            >
              Create One
            </button>
          </p>
        </div>
      </form>
    </>
  );
}
