import { Post, AiProvider, LinkedinAccount, UserSettings, User, RiskFlag } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

interface GeneratePostResponse {
  postId: string;
  draftText: string;
  route: 'AUTO' | 'HUMAN';
  status: string;
  needsHumanReview: boolean;
  qualityScore: number;
  riskFlags: RiskFlag[];
}

interface AuthResponse {
  user: User;
}

class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const url = `${API_BASE}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || 'Request failed');
    }

    return response.json();
  }

  async register(data: { email: string; password: string; name: string }): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data: { email: string; password: string }): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async logout(): Promise<{ message: string }> {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  async getProfile(): Promise<User> {
    return this.request('/users/me', {
      method: 'GET',
    });
  }

  async updateProfile(data: { name?: string }) {
    return this.request('/users/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async getSettings(): Promise<UserSettings> {
    return this.request('/settings', {
      method: 'GET',
    });
  }

  async updateSettings(data: any): Promise<UserSettings> {
    return this.request('/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async getAiProviders(): Promise<AiProvider[]> {
    return this.request('/ai-providers', {
      method: 'GET',
    });
  }

  async createAiProvider(data: any) {
    return this.request('/ai-providers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateAiProvider(id: string, data: any) {
    return this.request(`/ai-providers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteAiProvider(id: string) {
    return this.request(`/ai-providers/${id}`, {
      method: 'DELETE',
    });
  }

  async getLinkedinAuthUrl() {
    return this.request<{ url: string; state: string }>('/linkedin/auth-url', {
      method: 'GET',
    });
  }

  async getLinkedinStatus(): Promise<LinkedinAccount> {
    return this.request('/linkedin/status', {
      method: 'GET',
    });
  }

  async disconnectLinkedin() {
    return this.request('/linkedin/disconnect', {
      method: 'DELETE',
    });
  }

  async generatePost(prompt: string): Promise<GeneratePostResponse> {
    return this.request('/ai/generate-post', {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    });
  }

  async getPosts(status?: string): Promise<Post[]> {
    const query = status ? `?status=${status}` : '';
    return this.request(`/posts${query}`, {
      method: 'GET',
    });
  }

  async getPost(id: string): Promise<Post> {
    return this.request(`/posts/${id}`, {
      method: 'GET',
    });
  }

  async updatePostText(id: string, finalText: string): Promise<Post> {
    return this.request(`/posts/${id}/text`, {
      method: 'PUT',
      body: JSON.stringify({ finalText }),
    });
  }

  async approvePost(id: string): Promise<Post> {
    return this.request(`/posts/${id}/approve`, {
      method: 'POST',
    });
  }

  async rejectPost(id: string): Promise<Post> {
    return this.request(`/posts/${id}/reject`, {
      method: 'POST',
    });
  }

  async deletePost(id: string): Promise<{ message: string }> {
    return this.request(`/posts/${id}`, {
      method: 'DELETE',
    });
  }
}

export const api = new ApiClient();
