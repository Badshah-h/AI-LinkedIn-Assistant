'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { api } from '@/lib/api';
import { RiskFlag } from '@/types';
import { Send, Loader2, CheckCircle, XCircle, Edit } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface PostDraft {
  postId: string;
  draftText: string;
  route: 'AUTO' | 'HUMAN';
  status: string;
  needsHumanReview: boolean;
  qualityScore: number;
  riskFlags: RiskFlag[];
}

export default function ChatPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [isDiscarding, setIsDiscarding] = useState(false);
  const [currentDraft, setCurrentDraft] = useState<PostDraft | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isGenerating) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const prompt = input;
    setInput('');
    setIsGenerating(true);
    setCurrentDraft(null);

    try {
      const draft: PostDraft = await api.generatePost(prompt);

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `I've generated a LinkedIn post for you. Quality score: ${draft.qualityScore}/100. Route: ${draft.route}.${draft.needsHumanReview ? ' This post needs human review before publishing.' : ''}`,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      setCurrentDraft(draft);
    } catch (error) {
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `Failed to generate post: ${error instanceof Error ? error.message : 'Unknown error'}. Please check your AI provider configuration in Settings.`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);

      toast({
        title: 'Generation failed',
        description: error instanceof Error ? error.message : 'Could not generate post',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApprove = async () => {
    if (!currentDraft) return;
    setIsApproving(true);

    try {
      await api.approvePost(currentDraft.postId);

      toast({
        title: 'Post published!',
        description: 'Your post has been published to LinkedIn',
      });

      setCurrentDraft(null);
      router.push('/dashboard/posts');
    } catch (error) {
      toast({
        title: 'Publishing failed',
        description: error instanceof Error ? error.message : 'Could not publish post',
        variant: 'destructive',
      });
    } finally {
      setIsApproving(false);
    }
  };

  const handleEdit = () => {
    if (currentDraft) {
      router.push(`/dashboard/posts/${currentDraft.postId}`);
    }
  };

  const handleDiscard = async () => {
    if (!currentDraft) return;
    setIsDiscarding(true);

    try {
      await api.rejectPost(currentDraft.postId);

      setCurrentDraft(null);
      toast({
        title: 'Draft discarded',
        description: 'The post has been rejected',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Could not discard post',
        variant: 'destructive',
      });
    } finally {
      setIsDiscarding(false);
    }
  };

  return (
    <div className="h-full flex bg-background">
      <div className="flex-1 flex flex-col">
        <div className="border-b border-border p-4">
          <h2 className="text-xl font-semibold">AI Chat</h2>
          <p className="text-sm text-muted-foreground">Describe the post you want to create</p>
        </div>

        <ScrollArea ref={scrollRef} className="flex-1 p-4">
          <div className="space-y-4 max-w-3xl mx-auto">
            {messages.length === 0 && (
              <div className="text-center py-12">
                <p className="text-lg font-medium mb-2">Start creating your LinkedIn post</p>
                <p className="text-muted-foreground">Describe what you want to write about, and AI will generate a draft for you.</p>
              </div>
            )}
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-4 ${message.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                    }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  <p className="text-xs opacity-70 mt-2">
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            {isGenerating && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-lg p-4 flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Generating your post...</span>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <form onSubmit={handleSubmit} className="border-t border-border p-4">
          <div className="flex gap-2 max-w-3xl mx-auto">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your LinkedIn post... (e.g. 'Write a post about the importance of continuous learning in tech')"
              className="min-h-[60px] resize-none"
              disabled={isGenerating}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
            />
            <Button type="submit" size="icon" disabled={isGenerating || !input.trim()}>
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </form>
      </div>

      <div className="w-[400px] border-l border-border bg-card hidden lg:block">
        <div className="border-b border-border p-4">
          <h3 className="font-semibold">Post Preview</h3>
        </div>

        {currentDraft ? (
          <div className="p-4 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Generated Content</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <p className="text-sm whitespace-pre-wrap">{currentDraft.draftText}</p>
                </ScrollArea>
              </CardContent>
            </Card>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Quality Score</span>
                <Badge variant={currentDraft.qualityScore >= 85 ? 'default' : 'secondary'}>
                  {currentDraft.qualityScore}/100
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Route</span>
                <Badge variant={currentDraft.route === 'AUTO' ? 'default' : 'outline'}>
                  {currentDraft.route}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Human Review</span>
                <Badge variant={currentDraft.needsHumanReview ? 'destructive' : 'secondary'}>
                  {currentDraft.needsHumanReview ? 'Required' : 'Not Required'}
                </Badge>
              </div>

              {currentDraft.riskFlags.length > 0 && (
                <div className="space-y-1">
                  <span className="text-sm font-medium">Risk Flags</span>
                  <div className="flex flex-wrap gap-1">
                    {currentDraft.riskFlags.map((flag, i) => (
                      <Badge key={i} variant="destructive" className="text-xs">
                        {flag.message}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Button onClick={handleApprove} className="w-full" size="sm" disabled={isApproving}>
                {isApproving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle className="h-4 w-4 mr-2" />
                )}
                Approve & Publish
              </Button>
              <Button onClick={handleEdit} variant="outline" className="w-full" size="sm">
                <Edit className="h-4 w-4 mr-2" />
                Edit in Editor
              </Button>
              <Button onClick={handleDiscard} variant="ghost" className="w-full" size="sm" disabled={isDiscarding}>
                {isDiscarding ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4 mr-2" />
                )}
                Discard
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-4 text-center text-muted-foreground py-12">
            <p className="text-sm">Generate a post to see the preview here</p>
          </div>
        )}
      </div>
    </div>
  );
}
