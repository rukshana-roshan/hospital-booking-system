import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Eye, EyeOff } from 'lucide-react'
import { AuthShell } from '@/components/AuthShell'
import { Button, Field, Input, FormAlert } from '@/components/ui'
import { api } from '@/lib/api'
import { homeFor } from '@/lib/auth'
import type { User } from '@/lib/types'
import { site, telHref } from '@/lib/config'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

const schema = z.object({ email: z.string().trim().email('Please enter a valid email address'), password: z.string().min(1, 'Please enter your password') })
type F = z.infer<typeof schema>

export default function Login() {
  useDocumentTitle('Patient Login')
  const [show, setShow] = useState(false)
  const nav = useNavigate()
  const [params] = useSearchParams()
  const qc = useQueryClient()
  const { register, handleSubmit, formState: { errors } } = useForm<F>({ resolver: zodResolver(schema) })
  const m = useMutation({
    mutationFn: (v: F) => api<User>('/api/auth/login', { method: 'POST', json: v }),
    onSuccess: (u) => {
      qc.setQueryData(['me'], u)
      const next = params.get('next')
      nav(next && next.startsWith('/') && !next.startsWith('//') ? next : homeFor(u.role), { replace: true })
    },
  })
  return (
    <AuthShell title="Welcome back" intro="Sign in to view and manage your appointments.">
      <form onSubmit={handleSubmit((v) => m.mutate(v))} noValidate className="space-y-5">
        {m.isError && <FormAlert>{(m.error as Error).message}</FormAlert>}
        <Field label="Email address" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password?.message}>
          <div className="relative">
            <Input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" className="pr-12" aria-invalid={!!errors.password} {...register('password')} />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate hover:bg-mist" aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={m.isPending}>Sign in</Button>
        <p className="text-sm text-slate">Forgotten your password? Call <a href={telHref(site.phones.general)} className="font-semibold text-royal">{site.phones.general}</a> and our team will help.</p>
      </form>
      <p className="mt-8 border-t border-slate-200 pt-6 text-slate">New to Anaverse? <Link to="/register" className="font-semibold text-royal hover:underline">Create a patient account</Link></p>
      <p className="mt-3 text-sm text-slate">Staff and doctors sign in here too.</p>
    </AuthShell>
  )
}
