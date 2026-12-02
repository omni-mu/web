import { LoginForm } from '@/components/login-form';

export default function LoginPage() {
  return (
    <section className="w-full max-w-sm rounded-3xl border border-line bg-white p-7 shadow-sm sm:p-8" aria-labelledby="title">
      <header className="mb-6 flex items-center gap-3">
        <img src="/logo.svg" alt="" width={44} height={44} className="rounded-xl" />
        <span className="text-lg font-semibold tracking-tight">Omni <b className="font-bold text-brand">Admin</b></span>
      </header>
      <h1 id="title" className="text-2xl font-bold tracking-tight">Sign in</h1>
      <p className="mb-6 mt-1 text-muted">Use the admin username and password.</p>
      <LoginForm />
    </section>
  );
}
