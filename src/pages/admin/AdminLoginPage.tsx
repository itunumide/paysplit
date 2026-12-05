import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getAdminToken } from '../../lib/admin-api'
import { AuthShell } from '../../features/admin-auth/components/AuthShell'
import { PasswordInput } from '../../features/admin-auth/components/PasswordInput'
import { useAdminLogin } from '../../features/admin-auth/hooks'
import { adminLoginSchema, type AdminLoginValues } from '../../features/admin-auth/schema'

const input =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#2fa3f7] focus:ring-2 focus:ring-[#2fa3f7]/25'

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/admin'
  const [serverError, setServerError] = useState('')
  const login = useAdminLogin()

  const { register, handleSubmit, formState: { errors } } = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  })

  if (getAdminToken()) return <Navigate to={from} replace />

  const onSubmit = handleSubmit(async (v) => {
    setServerError('')
    try {
      await login.mutateAsync({ email: v.email.trim(), password: v.password, rememberMe: v.rememberMe })
      navigate(from, { replace: true })
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Something went wrong. Try again.')
    }
  })

  return (
    <AuthShell>
      <div className="w-full max-w-104.5">
        <h1 className="text-center text-2xl font-medium text-slate-950">Welcome back!</h1>
        <p className="mt-1 text-center text-[13px] text-slate-600">Please enter your details, to log in to your account</p>

        <form onSubmit={onSubmit} noValidate className="mt-7">
          {serverError && (
            <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">{serverError}</p>
          )}

          <div className="space-y-5">
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-[13px] font-medium text-slate-900">Email</label>
              <input
                id="admin-email" type="email" autoComplete="username" placeholder="Enter your email"
                aria-invalid={!!errors.email} className={input} {...register('email')}
              />
              {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-2 block text-[13px] font-medium text-slate-900">Password</label>
              <PasswordInput
                id="admin-password" autoComplete="current-password" placeholder="••••••"
                aria-invalid={!!errors.password} className={input} {...register('password')}
              />
              {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-[13px]">
            <label className="flex cursor-pointer items-center gap-2 text-slate-900">
              <input type="checkbox" className="size-4 rounded accent-[#2fa3f7]" {...register('rememberMe')} />
              Remember for 30 days
            </label>
            <Link to="/admin/forgot-password" className="text-[#2fa3f7] hover:underline">Forgot password</Link>
          </div>

          <div className="-mx-5 mt-6 border-t border-slate-200 px-5 pt-6">
            <button
              type="submit" disabled={login.isPending}
              className="w-full rounded-xl bg-[#2fa3f7] py-4 text-sm font-medium text-white transition-colors hover:bg-[#1d8de0] disabled:opacity-60"
            >
              {login.isPending ? 'Signing in…' : 'Confirm'}
            </button>
          </div>
        </form>
      </div>
    </AuthShell>
  )
}
