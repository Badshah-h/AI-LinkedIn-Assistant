import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Sparkles, Shield, Zap, ArrowRight, CheckCircle, Lightbulb, Rocket } from 'lucide-react';
import { ThemeSwitcher } from '@/components/theme-switcher';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/50 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 w-full bg-background/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
              PostAI
            </h1>
          </div>
          <div className="flex gap-4 items-center">
            <ThemeSwitcher />
            <Link href="/login">
              <Button variant="ghost" className="hidden sm:flex">Login</Button>
            </Link>
            <Link href="/register">
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="overflow-hidden">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left Content */}
            <div className="space-y-8 animate-slide-left">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-900 dark:text-blue-300">
                  <Rocket className="w-4 h-4" />
                  <span className="text-sm font-medium">AI-Powered Content Generation</span>
                </div>
                <h2 className="text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
                  <span className="block">Create LinkedIn</span>
                  <span className="text-gradient">Content in Seconds</span>
                </h2>
                <p className="text-xl text-muted-foreground dark:text-slate-400 max-w-xl">
                  Harness the power of AI to generate professional LinkedIn posts. Review, edit, and publish directly from our intuitive platform with complete human control.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/register">
                  <Button className="group bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-lg px-8 py-6 rounded-lg border-0 w-full sm:w-auto h-auto">
                    Start Free Trial
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button variant="outline" className="text-lg px-8 py-6 rounded-lg w-full sm:w-auto h-auto">
                    Sign In
                  </Button>
                </Link>
              </div>

              {/* Stats */}
              <div className="flex flex-col sm:flex-row gap-8 pt-8">
                <div className="space-y-2">
                  <p className="text-3xl font-bold text-gradient">500+</p>
                  <p className="text-sm text-muted-foreground dark:text-slate-400">Active Users</p>
                </div>
                <div className="space-y-2">
                  <p className="text-3xl font-bold text-gradient">10K+</p>
                  <p className="text-sm text-muted-foreground dark:text-slate-400">Posts Generated</p>
                </div>
                <div className="space-y-2">
                  <p className="text-3xl font-bold text-gradient">98%</p>
                  <p className="text-sm text-muted-foreground dark:text-slate-400">Satisfaction Rate</p>
                </div>
              </div>
            </div>

            {/* Right Visual */}
            <div className="relative hidden lg:block">
              <div className="relative w-full aspect-square">
                {/* Animated gradient orbs */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20 dark:from-blue-400/10 dark:to-purple-400/10 rounded-3xl blur-3xl animate-float" />
                <div className="absolute -bottom-8 -right-8 w-72 h-72 bg-gradient-to-tl from-purple-600/20 to-pink-600/20 dark:from-purple-400/10 dark:to-pink-400/10 rounded-full blur-3xl animate-pulse-glow" />
                
                {/* Card */}
                <div className="relative z-10 glass-effect rounded-2xl p-8 space-y-6 animate-slide-down">
                  <div className="space-y-4">
                    <div className="h-12 bg-gradient-to-r from-blue-200 to-purple-200 dark:from-blue-900/50 dark:to-purple-900/50 rounded-lg animate-pulse" />
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4 animate-pulse" />
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-5/6 animate-pulse" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-600 dark:bg-blue-500" />
                      <div className="w-8 h-8 rounded-full bg-purple-600 dark:bg-purple-500" />
                      <div className="w-8 h-8 rounded-full bg-pink-600 dark:bg-pink-500" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 lg:py-32 border-t border-border/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-16 animate-slide-up">
              <h3 className="text-4xl lg:text-5xl font-bold">
                Everything You Need
              </h3>
              <p className="text-xl text-muted-foreground dark:text-slate-400 max-w-2xl mx-auto">
                Powerful features designed to streamline your LinkedIn content creation workflow
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: Sparkles,
                  title: 'AI Content Generation',
                  description: 'Generate engaging LinkedIn posts using multiple AI providers - OpenAI, Google Gemini, Anthropic, and more.',
                  color: 'from-blue-600 to-cyan-600',
                },
                {
                  icon: Shield,
                  title: 'Human Control',
                  description: 'Review, edit, and approve all content before publishing. Quality scoring and risk assessment included.',
                  color: 'from-purple-600 to-pink-600',
                },
                {
                  icon: Zap,
                  title: 'LinkedIn Integration',
                  description: 'Connect your LinkedIn account via OAuth and publish directly. Manage your posting schedule effortlessly.',
                  color: 'from-orange-600 to-red-600',
                },
              ].map((feature, idx) => {
                const Icon = feature.icon;
                return (
                  <Card 
                    key={idx} 
                    className="glass-effect border-white/20 dark:border-slate-700/20 p-8 space-y-4 hover:shadow-lg transition-all duration-300 hover:-translate-y-2 group animate-slide-up"
                    style={{ animationDelay: `${idx * 100}ms` }}
                  >
                    <div className={`w-14 h-14 rounded-lg bg-gradient-to-br ${feature.color} p-3 group-hover:scale-110 transition-transform`}>
                      <Icon className="w-full h-full text-white" />
                    </div>
                    <h4 className="text-xl font-semibold">{feature.title}</h4>
                    <p className="text-muted-foreground dark:text-slate-400">{feature.description}</p>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20 lg:py-32 border-t border-border/50 bg-muted/30 dark:bg-slate-900/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-16 animate-slide-up">
              <h3 className="text-4xl lg:text-5xl font-bold">
                How It Works
              </h3>
              <p className="text-xl text-muted-foreground dark:text-slate-400">
                Four simple steps to streamline your LinkedIn presence
              </p>
            </div>

            <div className="space-y-8">
              {[
                {
                  step: 1,
                  title: 'Connect & Configure',
                  description: 'Link your LinkedIn account and set up your preferred AI provider with just a few clicks.',
                  icon: Lightbulb,
                },
                {
                  step: 2,
                  title: 'Describe Your Post',
                  description: 'Tell the AI what you want to post about. It can be as simple or detailed as you want.',
                  icon: Sparkles,
                },
                {
                  step: 3,
                  title: 'Review & Edit',
                  description: 'Get instant feedback with quality scores. Edit the content to match your voice perfectly.',
                  icon: Shield,
                },
                {
                  step: 4,
                  title: 'Publish',
                  description: 'Click to publish directly to LinkedIn, or schedule for later with our smart scheduler.',
                  icon: Rocket,
                },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex gap-8 items-start animate-slide-left" style={{ animationDelay: `${idx * 100}ms` }}>
                    <div className="flex-shrink-0">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center font-bold text-2xl glow-effect">
                        {item.step}
                      </div>
                    </div>
                    <div className="flex-grow">
                      <h4 className="text-2xl font-semibold mb-2">{item.title}</h4>
                      <p className="text-muted-foreground dark:text-slate-400 text-lg">{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-20 lg:py-32 border-t border-border/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
              <div className="space-y-8 animate-slide-right">
                <h3 className="text-4xl lg:text-5xl font-bold leading-tight">
                  Why Choose <span className="text-gradient">PostAI?</span>
                </h3>
                
                <div className="space-y-6">
                  {[
                    'Save 30-60 minutes per post with AI generation',
                    'Maintain complete control with human review',
                    'Support for multiple AI providers',
                    'Professional quality scoring system',
                    'Risk assessment and content safety',
                    'Beautiful, intuitive user interface',
                  ].map((benefit, idx) => (
                    <div key={idx} className="flex gap-4 items-start">
                      <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-500 flex-shrink-0 mt-0.5" />
                      <p className="text-lg text-muted-foreground dark:text-slate-400">{benefit}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative hidden lg:block">
                <div className="space-y-4">
                  {[1, 2, 3].map((_, idx) => (
                    <div 
                      key={idx}
                      className="glass-effect rounded-xl p-6 space-y-3 animate-slide-up"
                      style={{ animationDelay: `${idx * 150}ms` }}
                    >
                      <div className="h-4 bg-gradient-to-r from-blue-200 to-purple-200 dark:from-blue-900/50 dark:to-purple-900/50 rounded w-3/4 animate-pulse" />
                      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full animate-pulse" />
                      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-5/6 animate-pulse" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 lg:py-32 border-t border-border/50 bg-gradient-to-r from-blue-600/10 to-purple-600/10 dark:from-blue-600/5 dark:to-purple-600/5">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8 animate-slide-up">
            <h3 className="text-4xl lg:text-5xl font-bold leading-tight">
              Ready to Transform Your
              <br />
              <span className="text-gradient">LinkedIn Presence?</span>
            </h3>
            <p className="text-xl text-muted-foreground dark:text-slate-400 max-w-2xl mx-auto">
              Join hundreds of professionals who are already saving time and creating better content with AI.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/register">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-lg px-8 py-6 rounded-lg border-0 w-full sm:w-auto h-auto">
                  Get Started Free
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" className="text-lg px-8 py-6 rounded-lg w-full sm:w-auto h-auto">
                  Sign In
                </Button>
              </Link>
            </div>
            <p className="text-sm text-muted-foreground dark:text-slate-500">
              No credit card required. Get instant access to all features.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-12 bg-background/50 dark:bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-4">
              <h4 className="font-semibold">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground dark:text-slate-400">
                <li><a href="#" className="hover:text-foreground transition">Features</a></li>
                <li><a href="#" className="hover:text-foreground transition">Pricing</a></li>
                <li><a href="#" className="hover:text-foreground transition">Security</a></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground dark:text-slate-400">
                <li><a href="#" className="hover:text-foreground transition">About</a></li>
                <li><a href="#" className="hover:text-foreground transition">Blog</a></li>
                <li><a href="#" className="hover:text-foreground transition">Contact</a></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground dark:text-slate-400">
                <li><a href="#" className="hover:text-foreground transition">Privacy</a></li>
                <li><a href="#" className="hover:text-foreground transition">Terms</a></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold">Social</h4>
              <ul className="space-y-2 text-sm text-muted-foreground dark:text-slate-400">
                <li><a href="#" className="hover:text-foreground transition">Twitter</a></li>
                <li><a href="#" className="hover:text-foreground transition">LinkedIn</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border/50 pt-8 flex flex-col sm:flex-row justify-between items-center text-sm text-muted-foreground dark:text-slate-400">
            <p>&copy; 2024 PostAI. All rights reserved.</p>
            <div className="flex gap-6 mt-4 sm:mt-0">
              <a href="#" className="hover:text-foreground transition">Status</a>
              <a href="#" className="hover:text-foreground transition">Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
