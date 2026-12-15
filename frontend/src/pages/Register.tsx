import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AuthShell } from '@/components/AuthShell'
import { Button, Field, Input, FormAlert } from '@/components/ui'
import { api, ApiError } from '@/lib/api'
import type { User } from '@/lib/types'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

const schema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(120),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().regex(/^[+0-9 ]{9,20}$/, 'Please enter a valid phone number, e.g. +94 77 123 4567'),
  password: z.string().min(8, 'Use at least 8 characters').max(72).regex(/[A-Za-z]/, 'Include at least one letter').regex(/\d/, 'Include at least one number'),
  confirm: z.string(),
  terms: z.literal(true, { errorMap: () => ({ message: 'Please accept the terms to continue' }) }),
}).refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'Passwords do not match' })
type F = z.infer<typeof schema>

export default function Register() {
  useDocumentTitle('Patient Registration')
  const nav = useNavigate()
  const qc = useQueryClient()
  const { register, handleSubmit, setError, formState: { errors } } = useForm<F>({ resolver: zodResolver(schema) })
  const m = useMutation({
    mutationFn: (v: F) => api<User>('/api/auth/register', { method: 'POST', json: { fullName: v.fullName, email: v.email, phone: v.phone, password: v.password } }),
    onSuccess: (u) => { qc.setQueryData(['me'], u); nav('/dashboard', { replace: true }) },
    onError: (e) => { if (e instanceof ApiError && e.fieldErrors) Object.entries(e.fieldErrors).forEach(([k, msg]) => setError(k as keyof F, { message: msg })) },
  })
  return (
    <AuthShell title="Create your account" intro="Register once to book faster and keep track of your visits.">
      <form onSubmit={handleSubmit((v) => m.mutate(v))} noValidate className="space-y-5">
        {m.isError && <FormAlert>{(m.error as Error).message}</FormAlert>}
        <Field label="Full name" htmlFor="r-name" error={errors.fullName?.message} required><Input id="r-name" autoComplete="name" aria-invalid={!!errors.fullName} {...register('fullName')} /></Field>
        <Field label="Email address" htmlFor="r-email" error={errors.email?.message} required><Input id="r-email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} /></Field>
        <Field label="Mobile number" htmlFor="r-phone" error={errors.phone?.message} required><Input id="r-phone" type="tel" autoComplete="tel" placeholder="+94 77 123 4567" aria-invalid={!!errors.phone} {...register('phone')} /></Field>
        <Field label="Password" htmlFor="r-pass" hint="At least 8 characters, with a letter and a number." error={errors.password?.message} required><Input id="r-pass" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register('password')} /></Field>
        <Field label="Confirm password" htmlFor="r-confirm" error={errors.confirm?.message} required><Input id="r-confirm" type="password" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register('confirm')} /></Field>
        <label className="flex gap-3">
          <input type="checkbox" className="mt-1 h-5 w-5 rounded border-slate-300" {...register('terms')} />
          <span className="text-[0.95rem] text-slate">I agree to the <Link to="/terms" className="font-semibold text-royal">Terms</Link> and <Link to="/privacy" className="font-semibold text-royal">Privacy Policy</Link>.</span>
        </label>
        {errors.terms && <p role="alert" className="-mt-3 text-sm font-medium text-emergency">{errors.terms.message}</p>}
        <Button type="submit" size="lg" className="w-full" loading={m.isPending}>Create account</Button>
      </form>
      <p className="mt-8 border-t border-slate-200 pt-6 text-slate">Already registered? <Link to="/login" className="font-semibold text-royal hover:underline">Sign in</Link></p>
    </AuthShell>
  )
}
