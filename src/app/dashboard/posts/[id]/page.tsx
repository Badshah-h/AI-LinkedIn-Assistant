'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Post } from '@/types';
import { ArrowLeft, Save, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function PostDetailPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const postId = params.id as string;
  const [post, setPost] = useState<Post | null>(null);
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const data = await api.getPost(postId);
        setPost(data);
        setContent(data.finalText || data.draftText);
      } catch (error) {
        toast({
          title: 'Error',
          description: error instanceof Error ? error.message : 'Failed to load post',
          variant: 'destructive',
        });
        router.push('/dashboard/posts');
      } finally {
        setIsLoading(false);
      }
    };

    if (postId) {
      fetchPost();
    }
  }, [postId, router, toast]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updated = await api.updatePostText(postId, content);
      setPost(updated);

      toast({
        title: 'Saved',
        description: 'Post has been updated',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save post',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      if (content !== (post?.finalText || post?.draftText)) {
        await api.updatePostText(postId, content);
      }
      await api.approvePost(postId);

      toast({
        title: 'Published!',
        description: 'Your post has been published to LinkedIn',
      });

      router.push('/dashboard/posts');
    } catch (error) {
      toast({
        title: 'Publishing failed',
        description: error instanceof Error ? error.message : 'Could not publish post',
        variant: 'destructive',
      });
    } finally {
      setIsPublishing(false);
    }
  };

  const handleReject = async () => {
    setIsRejecting(true);
    try {
      await api.rejectPost(postId);

      toast({
        title: 'Post rejected',
        description: 'The post has been moved to rejected',
      });

      router.push('/dashboard/posts');
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to reject post',
        variant: 'destructive',
      });
    } finally {
      setIsRejecting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!post) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'posted':
        return 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400';
      case 'pending_review':
        return 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400';
      case 'draft':
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
      case 'failed':
        return 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400';
      case 'rejected':
        return 'bg-red-50 text-red-600 dark:bg-red-900/10 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/dashboard/posts">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Edit Post</h1>
          <p className="text-muted-foreground mt-1">Review and edit your content</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Content</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[400px] font-mono text-sm"
                placeholder="Write your LinkedIn post..."
              />
              <div className="flex gap-2 mt-4 flex-wrap">
                <Button onClick={handleSave} disabled={isSaving || content === (post.finalText || post.draftText)}>
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4 mr-2" />
                  )}
                  Save Changes
                </Button>
                {post.status !== 'posted' && post.status !== 'rejected' && (
                  <>
                    <Button onClick={handlePublish} disabled={isPublishing} variant="default">
                      {isPublishing ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle className="h-4 w-4 mr-2" />
                      )}
                      Publish to LinkedIn
                    </Button>
                    <Button onClick={handleReject} disabled={isRejecting} variant="destructive">
                      {isRejecting ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <XCircle className="h-4 w-4 mr-2" />
                      )}
                      Reject
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Post Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="text-sm font-medium">Status</span>
                <div className="mt-1">
                  <Badge className={getStatusColor(post.status)}>{post.status}</Badge>
                </div>
              </div>

              <div>
                <span className="text-sm font-medium">Route Type</span>
                <div className="mt-1">
                  <Badge variant="outline">{post.route}</Badge>
                </div>
              </div>

              {post.qualityScore && (
                <div>
                  <span className="text-sm font-medium">Quality Score</span>
                  <div className="mt-1">
                    <Badge variant={post.qualityScore >= 85 ? 'default' : 'secondary'}>
                      {post.qualityScore}/100
                    </Badge>
                  </div>
                </div>
              )}

              {post.riskFlags && post.riskFlags.length > 0 && (
                <div>
                  <span className="text-sm font-medium">Risk Flags</span>
                  <div className="mt-1 space-y-1">
                    {post.riskFlags.map((flag, i) => (
                      <Badge key={i} variant="destructive" className="mr-1">
                        {flag.message}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <span className="text-sm font-medium">Created</span>
                <p className="text-sm text-muted-foreground mt-1">
                  {new Date(post.createdAt).toLocaleString()}
                </p>
              </div>

              {post.postedAt && (
                <div>
                  <span className="text-sm font-medium">Published</span>
                  <p className="text-sm text-muted-foreground mt-1">
                    {new Date(post.postedAt).toLocaleString()}
                  </p>
                </div>
              )}

              {post.linkedinPostId && (
                <div>
                  <span className="text-sm font-medium">LinkedIn Post ID</span>
                  <p className="text-sm text-muted-foreground mt-1 break-all">
                    {post.linkedinPostId}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
