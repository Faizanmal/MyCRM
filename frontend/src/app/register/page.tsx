'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';

interface RegistrationForm {
  first_name: string;
  last_name: string;
  email: string;
  organization_name: string;
  password: string;
  password_confirm: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState<RegistrationForm>({
    first_name: '',
    last_name: '',
    email: '',
    organization_name: '',
    password: '',
    password_confirm: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const updateField = (field: keyof RegistrationForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (form.password !== form.password_confirm) {
      setError('The passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await register({
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim(),
        organization_name: form.organization_name.trim(),
        password: form.password,
      });
      router.replace('/dashboard');
    } catch (registrationError) {
      const responseData = (
        registrationError as { response?: { data?: Record<string, unknown> } }
      ).response?.data;
      const responseMessage = responseData
        ? Object.values(responseData)
            .flatMap((value) => (Array.isArray(value) ? value : [value]))
            .find((value): value is string => typeof value === 'string')
        : undefined;
      setError(
        responseMessage ??
          (registrationError instanceof Error
            ? registrationError.message
            : 'We could not create your account. Please try again.'),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const fields: Array<{
    name: keyof RegistrationForm;
    label: string;
    type: string;
    autoComplete: string;
  }> = [
    { name: 'first_name', label: 'First name', type: 'text', autoComplete: 'given-name' },
    { name: 'last_name', label: 'Last name', type: 'text', autoComplete: 'family-name' },
    { name: 'email', label: 'Work email', type: 'email', autoComplete: 'email' },
    {
      name: 'organization_name',
      label: 'Company or workspace name',
      type: 'text',
      autoComplete: 'organization',
    },
    {
      name: 'password',
      label: 'Password',
      type: 'password',
      autoComplete: 'new-password',
    },
    {
      name: 'password_confirm',
      label: 'Confirm password',
      type: 'password',
      autoComplete: 'new-password',
    },
  ];

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-gray-950 via-gray-900 to-indigo-950 px-4 py-12">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-purple-500/15 blur-3xl" />

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 w-full max-w-xl"
      >
        <div className="mb-7 flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 via-purple-500 to-pink-500 shadow-lg shadow-purple-500/25">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="text-2xl font-bold text-white">MyCRM</span>
        </div>

        <div className="glass-card rounded-3xl border border-white/10 p-7 shadow-2xl sm:p-9">
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-bold text-white">Create your workspace</h1>
            <p className="mt-2 text-sm text-gray-400">
              Set up your account and invite your team when you&apos;re ready.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((field) => (
                <div key={field.name} className="space-y-2">
                  <Label htmlFor={field.name} className="text-gray-200">
                    {field.label}
                  </Label>
                  <Input
                    id={field.name}
                    name={field.name}
                    type={field.type}
                    autoComplete={field.autoComplete}
                    value={form[field.name]}
                    onChange={(event) => updateField(field.name, event.target.value)}
                    required
                    minLength={field.name === 'password' || field.name === 'password_confirm' ? 8 : undefined}
                    disabled={isLoading}
                    className="h-11 text-white placeholder:text-gray-500"
                  />
                </div>
              ))}
            </div>

            <p className="text-xs text-gray-500">
              Use at least 8 characters. Your workspace starts on the free trial plan.
            </p>

            <Button
              type="submit"
              variant="premium"
              size="lg"
              className="mt-2 h-12 w-full"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating workspace...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-gray-400">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-blue-300 hover:text-blue-200">
            Sign in
          </Link>
        </p>
      </motion.section>
    </main>
  );
}
