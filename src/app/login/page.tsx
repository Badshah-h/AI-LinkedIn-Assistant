'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, ArrowRight, Mail, Lock, Sparkles } from 'lucide-react';
import { ThemeSwitcher } from '@/components/theme-switcher';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all fields',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await login(email, password);
    } catch (error) {
      toast({
        title: 'Login failed',
        description: error instanceof Error ? error.message : 'Invalid credentials',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background dark:bg-slate-950 grid grid-cols-1 lg:grid-cols-2 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-600/10 dark:bg-blue-600/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-600/10 dark:bg-purple-600/5 rounded-full blur-3xl" />
      </div>

      {/* Left side - Animated Content */}
      <div className="hidden lg:flex flex-col justify-center items-center p-12 relative z-10">
        <div className="space-y-8 max-w-md text-center animate-slide-left">
          <div className="space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-5xl font-bold tracking-tight">
              Welcome Back
            </h1>
            <p className="text-xl text-muted-foreground dark:text-slate-400">
              Sign in to your account and continue creating amazing LinkedIn content with AI.
            </p>
          </div>

          {/* Animated features list */}
          <div className="space-y-4 pt-8">
            {[
              { text: 'AI-powered content generation', delay: '0ms' },
              { text: 'Direct LinkedIn integration', delay: '100ms' },
              { text: 'Human-in-the-loop approval', delay: '200ms' },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 animate-slide-right"
                style={{ animationDelay: item.delay }}
              >
                <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 rounded-full bg-green-600 dark:bg-green-400" />
                </div>
                <span className="text-sm font-medium">{item.text}</span>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 pt-8">
            <div className="space-y-1 p-4 rounded-lg bg-white/50 dark:bg-white/5 backdrop-blur-sm">
              <p className="text-2xl font-bold text-gradient">500+</p>
              <p className="text-xs text-muted-foreground dark:text-slate-500">Active Users</p>
            </div>
            <div className="space-y-1 p-4 rounded-lg bg-white/50 dark:bg-white/5 backdrop-blur-sm">
              <p className="text-2xl font-bold text-gradient">10K+</p>
              <p className="text-xs text-muted-foreground dark:text-slate-500">Posts Created</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="flex flex-col justify-center items-center p-6 lg:p-12 relative z-20">
        {/* Theme switcher */}
        <div className="absolute top-6 right-6">
          <ThemeSwitcher />
        </div>

        <div className="w-full max-w-md animate-slide-up">
          <Card className="glass-effect border-white/20 dark:border-slate-700/20 shadow-xl">
            <CardHeader className="space-y-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="lg:hidden w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold">Sign In</h2>
              </div>
              <CardDescription className="text-base">
                Enter your email and password to access your account
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                {/* Email Field */}
                <div className="space-y-2 animate-slide-up" style={{ animationDelay: '100ms' }}>
                  <Label htmlFor="email" className="text-sm font-medium">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={isSubmitting}
                      autoComplete="email"
                      className="pl-10 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/20 focus:border-blue-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-2 animate-slide-up" style={{ animationDelay: '200ms' }}>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-sm font-medium">
                      Password
                    </Label>
                    <Link
                      href="#"
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium"
                    >
                      Forgot?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={isSubmitting}
                      autoComplete="current-password"
                      className="pl-10 bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-slate-700/20 focus:border-blue-500 transition-colors"
                    />
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex flex-col space-y-4">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full group bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 font-semibold py-6 rounded-lg animate-slide-up text-base"
                  style={{ animationDelay: '300ms' }}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>

                {/* Divider */}
                <div className="relative my-2">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border/30" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background dark:bg-slate-950 px-2 text-muted-foreground dark:text-slate-500">
                      New to PostAI?
                    </span>
                  </div>
                </div>

                <Link href="/register" className="w-full">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full font-semibold py-6 rounded-lg border-white/20 dark:border-slate-700/20 hover:bg-white/50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    Create Account
                  </Button>
                </Link>
              </CardFooter>
            </form>
          </Card>

          {/* Footer text */}
          <p className="text-center text-xs text-muted-foreground dark:text-slate-500 mt-6">
            By signing in, you agree to our{' '}
            <a href="#" className="underline hover:text-foreground transition">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="underline hover:text-foreground transition">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
