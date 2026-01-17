import { apiClient } from '@/lib/api-client';

export interface EmergencyContact {
  name: string;
  number: string;
}

export interface QuickLink {
  name: string;
  url: string;
  icon: string;
}

export interface Constants {
  faculties: string[];
  interests: string[];
  challenges: string[];
  suggestedPrompts: string[];
  emergencyContacts: EmergencyContact[];
  quickLinks: QuickLink[];
}

class ConstantsService {
  private cache: Partial<Constants> = {};
  private cacheTimestamp: { [key: string]: number } = {};
  private CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  private isCacheValid(key: string): boolean {
    return (
      this.cache[key as keyof Constants] !== undefined &&
      this.cacheTimestamp[key] &&
      Date.now() - this.cacheTimestamp[key] < this.CACHE_DURATION
    );
  }

  private async fetchFromAPI<T>(endpoint: string, cacheKey: string): Promise<T> {
    if (this.isCacheValid(cacheKey)) {
      return this.cache[cacheKey as keyof Constants] as T;
    }

    const response = await apiClient.get(`/constants/${endpoint}`);
    this.cache[cacheKey as keyof Constants] = response.data.data as any;
    this.cacheTimestamp[cacheKey] = Date.now();
    return response.data.data;
  }

  async getAllConstants(): Promise<Constants> {
    if (this.isCacheValid('all')) {
      return this.cache as Constants;
    }

    const response = await apiClient.get('/constants');
    const data = response.data.data;
    
    this.cache = data;
    this.cacheTimestamp['all'] = Date.now();
    
    return data;
  }

  async getFaculties(): Promise<string[]> {
    return this.fetchFromAPI<string[]>('faculties', 'faculties');
  }

  async getInterests(): Promise<string[]> {
    return this.fetchFromAPI<string[]>('interests', 'interests');
  }

  async getChallenges(): Promise<string[]> {
    return this.fetchFromAPI<string[]>('challenges', 'challenges');
  }

  async getSuggestedPrompts(): Promise<string[]> {
    return this.fetchFromAPI<string[]>('suggested-prompts', 'suggestedPrompts');
  }

  async getEmergencyContacts(): Promise<EmergencyContact[]> {
    return this.fetchFromAPI<EmergencyContact[]>('emergency-contacts', 'emergencyContacts');
  }

  async getQuickLinks(): Promise<QuickLink[]> {
    return this.fetchFromAPI<QuickLink[]>('quick-links', 'quickLinks');
  }

  clearCache() {
    this.cache = {};
    this.cacheTimestamp = {};
  }
}

export const constantsService = new ConstantsService();
