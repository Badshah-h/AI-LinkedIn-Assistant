'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Badge } from '@/components/ui/badge';
import { UserSettings, AiProvider, LinkedinAccount } from '@/types';
import { Loader2, Plus, Trash2, CheckCircle, XCircle, ExternalLink } from 'lucide-react';
import { api } from '@/lib/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useSearchParams } from 'next/navigation';

export default function SettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const defaultTab = searchParams.get('tab') || 'profile';
  const oauthStatus = searchParams.get('status');

  const [profileName, setProfileName] = useState(user?.name || '');
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [aiProviders, setAiProviders] = useState<AiProvider[]>([]);
  const [linkedInAccount, setLinkedInAccount] = useState<LinkedinAccount | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isSavingProvider, setIsSavingProvider] = useState(false);
  const [showProviderDialog, setShowProviderDialog] = useState(false);
  const [editingProvider, setEditingProvider] = useState<AiProvider | null>(null);
  const [isConnectingLinkedIn, setIsConnectingLinkedIn] = useState(false);
  const [isDisconnectingLinkedIn, setIsDisconnectingLinkedIn] = useState(false);

  const [providerForm, setProviderForm] = useState({
    name: 'openai',
    apiKey: '',
    model: '',
    isActive: false,
  });

  const fetchData = useCallback(async () => {
    try {
      const results = await Promise.allSettled([
        api.getSettings(),
        api.getAiProviders(),
        api.getLinkedinStatus(),
      ]);

      if (results[0].status === 'fulfilled') setSettings(results[0].value);
      if (results[1].status === 'fulfilled') setAiProviders(results[1].value);
      if (results[2].status === 'fulfilled') setLinkedInAccount(results[2].value);
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to load settings',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (oauthStatus === 'success') {
      toast({
        title: 'LinkedIn Connected',
        description: 'Your LinkedIn account has been connected successfully',
      });
      fetchData();
    } else if (oauthStatus === 'error') {
      toast({
        title: 'Connection Failed',
        description: 'Failed to connect your LinkedIn account',
        variant: 'destructive',
      });
    }
  }, [oauthStatus, toast, fetchData]);

  const handleSaveProfile = async () => {
    if (!profileName.trim() || profileName.trim().length < 2) {
      toast({
        title: 'Validation Error',
        description: 'Name must be at least 2 characters',
        variant: 'destructive',
      });
      return;
    }

    setIsSavingProfile(true);
    try {
      await api.updateProfile({ name: profileName.trim() });
      toast({
        title: 'Profile updated',
        description: 'Your profile has been updated',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update profile',
        variant: 'destructive',
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!settings) return;

    setIsSavingSettings(true);
    try {
      const updated = await api.updateSettings({
        autoPostEnabled: settings.autoPostEnabled,
        hybridEnabled: settings.hybridEnabled,
        minHoursBetweenPosts: settings.minHoursBetweenPosts,
        defaultTone: settings.defaultTone,
        defaultLanguage: settings.defaultLanguage,
      });

      setSettings(updated);

      toast({
        title: 'Settings saved',
        description: 'Your preferences have been updated',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save settings',
        variant: 'destructive',
      });
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleSaveProvider = async () => {
    if (!providerForm.name || !providerForm.model) {
      toast({
        title: 'Validation Error',
        description: 'Provider name and model are required',
        variant: 'destructive',
      });
      return;
    }

    if (!editingProvider && (!providerForm.apiKey || providerForm.apiKey.length < 10)) {
      toast({
        title: 'Validation Error',
        description: 'A valid API key is required',
        variant: 'destructive',
      });
      return;
    }

    setIsSavingProvider(true);
    try {
      const payload: any = {
        name: providerForm.name,
        model: providerForm.model,
        isActive: providerForm.isActive,
      };

      if (providerForm.apiKey) {
        payload.apiKey = providerForm.apiKey;
      }

      if (editingProvider) {
        await api.updateAiProvider(editingProvider.id, payload);
      } else {
        payload.apiKey = providerForm.apiKey;
        await api.createAiProvider(payload);
      }

      toast({
        title: 'Provider saved',
        description: 'AI provider has been configured',
      });

      setShowProviderDialog(false);
      setEditingProvider(null);
      setProviderForm({ name: 'openai', apiKey: '', model: '', isActive: false });
      fetchData();
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save provider',
        variant: 'destructive',
      });
    } finally {
      setIsSavingProvider(false);
    }
  };

  const handleDeleteProvider = async (id: string) => {
    try {
      await api.deleteAiProvider(id);

      toast({
        title: 'Provider deleted',
        description: 'AI provider has been removed',
      });

      fetchData();
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete provider',
        variant: 'destructive',
      });
    }
  };

  const handleToggleProvider = async (provider: AiProvider) => {
    try {
      await api.updateAiProvider(provider.id, { isActive: !provider.isActive });
      toast({
        title: provider.isActive ? 'Provider deactivated' : 'Provider activated',
      });
      fetchData();
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update provider',
        variant: 'destructive',
      });
    }
  };

  const handleConnectLinkedIn = async () => {
    setIsConnectingLinkedIn(true);
    try {
      const { url } = await api.getLinkedinAuthUrl();
      window.location.href = url;
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to initiate LinkedIn connection',
        variant: 'destructive',
      });
      setIsConnectingLinkedIn(false);
    }
  };

  const handleDisconnectLinkedIn = async () => {
    setIsDisconnectingLinkedIn(true);
    try {
      await api.disconnectLinkedin();
      setLinkedInAccount({ connected: false });

      toast({
        title: 'Disconnected',
        description: 'LinkedIn account has been disconnected',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to disconnect LinkedIn',
        variant: 'destructive',
      });
    } finally {
      setIsDisconnectingLinkedIn(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and preferences</p>
      </div>

      <Tabs defaultValue={defaultTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="posting">Posting Behavior</TabsTrigger>
          <TabsTrigger value="ai">AI Providers</TabsTrigger>
          <TabsTrigger value="linkedin">LinkedIn</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your account details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Name</Label>
                <Input
                  id="profile-name"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="Your name"
                  minLength={2}
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={user?.email || ''} disabled />
                <p className="text-xs text-muted-foreground">Email cannot be changed</p>
              </div>
              <Button onClick={handleSaveProfile} disabled={isSavingProfile}>
                {isSavingProfile && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update Profile
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="posting">
          <Card>
            <CardHeader>
              <CardTitle>Posting Behavior</CardTitle>
              <CardDescription>Configure how posts are handled and routed</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Auto-post enabled</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically publish high-quality posts without review
                  </p>
                </div>
                <Switch
                  checked={settings?.autoPostEnabled || false}
                  onCheckedChange={(checked) =>
                    setSettings(prev => prev ? { ...prev, autoPostEnabled: checked } : null)
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Hybrid mode</Label>
                  <p className="text-sm text-muted-foreground">
                    Auto-post high quality, require review for flagged content
                  </p>
                </div>
                <Switch
                  checked={settings?.hybridEnabled || false}
                  onCheckedChange={(checked) =>
                    setSettings(prev => prev ? { ...prev, hybridEnabled: checked } : null)
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="min-hours">Minimum hours between posts</Label>
                <Input
                  id="min-hours"
                  type="number"
                  min={1}
                  max={168}
                  value={settings?.minHoursBetweenPosts || 12}
                  onChange={(e) =>
                    setSettings(prev => prev ? { ...prev, minHoursBetweenPosts: parseInt(e.target.value) || 12 } : null)
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Default Tone</Label>
                <Select
                  value={settings?.defaultTone || 'professional'}
                  onValueChange={(value) =>
                    setSettings(prev => prev ? { ...prev, defaultTone: value } : null)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="story">Story</SelectItem>
                    <SelectItem value="educational">Educational</SelectItem>
                    <SelectItem value="motivational">Motivational</SelectItem>
                    <SelectItem value="case_study">Case Study</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Default Language</Label>
                <Select
                  value={settings?.defaultLanguage || 'en'}
                  onValueChange={(value) =>
                    setSettings(prev => prev ? { ...prev, defaultLanguage: value } : null)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                    <SelectItem value="de">German</SelectItem>
                    <SelectItem value="pt">Portuguese</SelectItem>
                    <SelectItem value="zh">Chinese</SelectItem>
                    <SelectItem value="ja">Japanese</SelectItem>
                    <SelectItem value="ko">Korean</SelectItem>
                    <SelectItem value="ar">Arabic</SelectItem>
                    <SelectItem value="hi">Hindi</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={handleSaveSettings} disabled={isSavingSettings}>
                {isSavingSettings && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>AI Providers</CardTitle>
                  <CardDescription>Manage your AI provider configurations</CardDescription>
                </div>
                <Button onClick={() => {
                  setEditingProvider(null);
                  setProviderForm({ name: 'openai', apiKey: '', model: '', isActive: false });
                  setShowProviderDialog(true);
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Provider
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {aiProviders.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">No AI providers configured</p>
                  <p className="text-sm text-muted-foreground">
                    Add an AI provider to start generating LinkedIn posts
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {aiProviders.map((provider) => (
                    <div
                      key={provider.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium capitalize">{provider.name}</span>
                          {provider.isActive && (
                            <Badge variant="default">Active</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Model: {provider.model} &middot; API Key: {provider.apiKey}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleProvider(provider)}
                        >
                          {provider.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingProvider(provider);
                            setProviderForm({
                              name: provider.name,
                              apiKey: '',
                              model: provider.model,
                              isActive: provider.isActive,
                            });
                            setShowProviderDialog(true);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteProvider(provider.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="linkedin">
          <Card>
            <CardHeader>
              <CardTitle>LinkedIn Connection</CardTitle>
              <CardDescription>Manage your LinkedIn account integration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Connection Status</span>
                    {linkedInAccount?.connected ? (
                      <Badge variant="default" className="flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Connected
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <XCircle className="h-3 w-3" />
                        Not Connected
                      </Badge>
                    )}
                    {linkedInAccount?.needsReconnect && (
                      <Badge variant="destructive">Token Expired</Badge>
                    )}
                  </div>
                  {linkedInAccount?.profileName && (
                    <p className="text-sm text-muted-foreground">
                      {linkedInAccount.profileName}
                    </p>
                  )}
                  {linkedInAccount?.profileUrl && (
                    <a
                      href={linkedInAccount.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline inline-flex items-center gap-1"
                    >
                      View Profile <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {linkedInAccount?.expiresAt && (
                    <p className="text-xs text-muted-foreground">
                      Token expires: {new Date(linkedInAccount.expiresAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleConnectLinkedIn}
                    disabled={isConnectingLinkedIn}
                  >
                    {isConnectingLinkedIn && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {linkedInAccount?.connected ? 'Reconnect' : 'Connect LinkedIn'}
                  </Button>
                  {linkedInAccount?.connected && (
                    <Button
                      variant="outline"
                      onClick={handleDisconnectLinkedIn}
                      disabled={isDisconnectingLinkedIn}
                    >
                      {isDisconnectingLinkedIn && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Disconnect
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showProviderDialog} onOpenChange={(open) => {
        if (!open) {
          setShowProviderDialog(false);
          setEditingProvider(null);
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingProvider ? 'Edit AI Provider' : 'Add AI Provider'}
            </DialogTitle>
            <DialogDescription>
              Configure your AI provider settings. API keys are encrypted at rest.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Provider</Label>
              <Select
                value={providerForm.name}
                onValueChange={(value) => setProviderForm({ ...providerForm, name: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="openai">OpenAI</SelectItem>
                  <SelectItem value="gemini">Google Gemini</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>API Key</Label>
              <Input
                type="password"
                value={providerForm.apiKey}
                onChange={(e) => setProviderForm({ ...providerForm, apiKey: e.target.value })}
                placeholder={editingProvider ? 'Leave empty to keep current key' : 'sk-...'}
              />
              {editingProvider && (
                <p className="text-xs text-muted-foreground">Leave blank to keep existing key</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Model</Label>
              <Input
                value={providerForm.model}
                onChange={(e) => setProviderForm({ ...providerForm, model: e.target.value })}
                placeholder={providerForm.name === 'openai' ? 'gpt-4' : 'gemini-1.5-flash'}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Set as active provider</Label>
              <Switch
                checked={providerForm.isActive}
                onCheckedChange={(checked) => setProviderForm({ ...providerForm, isActive: checked })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowProviderDialog(false);
              setEditingProvider(null);
            }}>
              Cancel
            </Button>
            <Button onClick={handleSaveProvider} disabled={isSavingProvider}>
              {isSavingProvider && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingProvider ? 'Update Provider' : 'Add Provider'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
