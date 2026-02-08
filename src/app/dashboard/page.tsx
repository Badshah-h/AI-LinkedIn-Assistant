'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, FileText, Settings as SettingsIcon, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { Post } from '@/types';
import { api } from '@/lib/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalPosts: 0,
    publishedPosts: 0,
    pendingPosts: 0,
    draftPosts: 0,
    linkedInConnected: false,
    aiConfigured: false,
  });
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const results = await Promise.allSettled([
          api.getPosts(),
          api.getLinkedinStatus(),
          api.getAiProviders(),
        ]);

        const posts = results[0].status === 'fulfilled' ? results[0].value : [];
        const linkedIn = results[1].status === 'fulfilled' ? results[1].value : null;
        const aiProviders = results[2].status === 'fulfilled' ? results[2].value : [];

        setStats({
          totalPosts: posts.length,
          publishedPosts: posts.filter((p: Post) => p.status === 'posted').length,
          pendingPosts: posts.filter((p: Post) => p.status === 'pending_review').length,
          draftPosts: posts.filter((p: Post) => p.status === 'draft').length,
          linkedInConnected: linkedIn?.connected || false,
          aiConfigured: aiProviders.some((p: any) => p.isActive),
        });

        setRecentPosts(posts.slice(0, 5));
      } catch {
        // Silent fail - stats remain at defaults
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Welcome section */}
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {user?.name}!</h1>
        <p className="text-muted-foreground mt-1">
          Here's what's happening with your LinkedIn content
        </p>
      </div>

      {/* Setup alerts */}
      {(!stats.linkedInConnected || !stats.aiConfigured) && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900">
          <CardHeader>
            <CardTitle className="text-amber-900 dark:text-amber-100">Setup Required</CardTitle>
            <CardDescription className="text-amber-700 dark:text-amber-200">
              Complete your setup to start generating LinkedIn posts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {!stats.aiConfigured && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-amber-900 dark:text-amber-100">Configure AI Provider</span>
                <Button asChild size="sm" variant="outline">
                  <Link href="/dashboard/settings?tab=ai">Configure</Link>
                </Button>
              </div>
            )}
            {!stats.linkedInConnected && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-amber-900 dark:text-amber-100">Connect LinkedIn Account</span>
                <Button asChild size="sm" variant="outline">
                  <Link href="/dashboard/settings?tab=linkedin">Connect</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Stats grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPosts}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Published</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.publishedPosts}</div>
            <p className="text-xs text-muted-foreground">Live on LinkedIn</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingPosts + stats.draftPosts}</div>
            <p className="text-xs text-muted-foreground">Drafts & pending review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
            <SettingsIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.linkedInConnected && stats.aiConfigured ? '✓' : '⚠'}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.linkedInConnected && stats.aiConfigured ? 'Ready' : 'Setup needed'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/dashboard/chat">
            <CardHeader>
              <MessageSquare className="h-8 w-8 mb-2 text-primary" />
              <CardTitle>Generate New Post</CardTitle>
              <CardDescription>
                Use AI to create engaging LinkedIn content
              </CardDescription>
            </CardHeader>
          </Link>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/dashboard/posts">
            <CardHeader>
              <FileText className="h-8 w-8 mb-2 text-primary" />
              <CardTitle>Manage Posts</CardTitle>
              <CardDescription>
                View, edit, and publish your content
              </CardDescription>
            </CardHeader>
          </Link>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/dashboard/settings">
            <CardHeader>
              <SettingsIcon className="h-8 w-8 mb-2 text-primary" />
              <CardTitle>Settings</CardTitle>
              <CardDescription>
                Configure AI, LinkedIn, and posting behavior
              </CardDescription>
            </CardHeader>
          </Link>
        </Card>
      </div>

      {/* Recent posts */}
      {recentPosts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Posts</CardTitle>
            <CardDescription>Your latest LinkedIn content</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentPosts.map((post) => (
                <div key={post.id} className="flex items-start justify-between border-b pb-4 last:border-0">
                  <div className="flex-1">
                    <p className="text-sm line-clamp-2">{post.draftText}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${post.status === 'posted'
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                        : post.status === 'draft'
                          ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400'
                        }`}>
                        {post.status}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/dashboard/posts/${post.id}`}>View</Link>
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
