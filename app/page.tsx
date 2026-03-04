import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Link2, BarChart2, Settings2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'LinkShortner — Short links, big impact',
  description:
    'Create short, shareable links in seconds and track every click with real-time analytics.',
};

const FEATURES = [
  {
    icon: Zap,
    title: 'Instant link shortening',
    description:
      'Paste any long URL and get a concise short link in one click — no fuss, no friction.',
  },
  {
    icon: BarChart2,
    title: 'Click analytics',
    description:
      'Track how many times each link is clicked so you always know what is performing.',
  },
  {
    icon: Settings2,
    title: 'Full link management',
    description:
      'View, edit, and delete all your short links from one clean dashboard.',
  },
  {
    icon: Link2,
    title: 'Custom slugs',
    description:
      'Choose a memorable slug for any link so your URLs stay on-brand and easy to share.',
  },
];

export default async function Home() {
  const { userId } = await auth();
  if (userId) redirect('/dashboard');

  return (
    <main className="flex flex-col items-center">
      {/* Hero */}
      <section className="flex w-full flex-col items-center gap-6 px-6 py-24 text-center">
        <h1 className="max-w-2xl text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
          Short links.{' '}
          <span className="text-primary">Big impact.</span>
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          Create short, shareable links in seconds and track every click with
          real-time analytics — all from one simple dashboard.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/sign-up">Get started for free</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/sign-in">Sign in</Link>
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="w-full max-w-5xl px-6 pb-24">
        <h2 className="mb-10 text-center text-2xl font-bold tracking-tight sm:text-3xl">
          Everything you need to manage your links
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <Card key={title}>
              <CardHeader>
                <Icon className="size-8 text-primary" aria-hidden="true" />
                <CardTitle className="mt-2 text-base">{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA banner */}
      <section className="w-full bg-primary px-6 py-16 text-center text-primary-foreground">
        <h2 className="mb-4 text-2xl font-bold sm:text-3xl">
          Ready to shorten your first link?
        </h2>
        <p className="mb-8 text-primary-foreground/80">
          Join today — it&apos;s free to get started.
        </p>
        <Button asChild variant="secondary" size="lg">
          <Link href="/sign-up">Create your account</Link>
        </Button>
      </section>
    </main>
  );
}
