import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ContactCreateRequest,
  ContactMessage,
  CraftItem,
  DashboardSummary,
  ProjectItem,
  ProjectUpsertRequest,
  PublicPortfolio,
  SiteProfile,
  StoryboardAct,
} from '../models/portfolio.models';

@Injectable({ providedIn: 'root' })
export class PortfolioApiService {
  private readonly http = inject(HttpClient);

  getPublicPortfolio(): Observable<PublicPortfolio> {
    return this.http.get<PublicPortfolio>('/api/portfolio');
  }

  submitContact(payload: ContactCreateRequest): Observable<ContactMessage> {
    return this.http.post<ContactMessage>('/api/contact', payload);
  }

  // Admin endpoints
  getDashboard(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>('/api/admin/dashboard');
  }

  updateProfile(profile: SiteProfile): Observable<SiteProfile> {
    return this.http.put<SiteProfile>('/api/admin/profile', profile);
  }

  getAdminProjects(): Observable<ProjectItem[]> {
    return this.http.get<ProjectItem[]>('/api/admin/projects');
  }

  createProject(req: ProjectUpsertRequest): Observable<ProjectItem> {
    return this.http.post<ProjectItem>('/api/admin/projects', req);
  }

  updateProject(id: number, req: ProjectUpsertRequest): Observable<ProjectItem> {
    return this.http.put<ProjectItem>(`/api/admin/projects/${id}`, req);
  }

  deleteProject(id: number): Observable<void> {
    return this.http.delete<void>(`/api/admin/projects/${id}`);
  }

  getStoryboardActs(): Observable<StoryboardAct[]> {
    return this.http.get<StoryboardAct[]>('/api/admin/storyboard');
  }

  createStoryboardAct(req: Omit<StoryboardAct, 'id'>): Observable<StoryboardAct> {
    return this.http.post<StoryboardAct>('/api/admin/storyboard', req);
  }

  updateStoryboardAct(id: number, req: Omit<StoryboardAct, 'id'>): Observable<StoryboardAct> {
    return this.http.put<StoryboardAct>(`/api/admin/storyboard/${id}`, req);
  }

  deleteStoryboardAct(id: number): Observable<void> {
    return this.http.delete<void>(`/api/admin/storyboard/${id}`);
  }

  getCraftItems(): Observable<CraftItem[]> {
    return this.http.get<CraftItem[]>('/api/admin/craft');
  }

  createCraftItem(req: Omit<CraftItem, 'id'>): Observable<CraftItem> {
    return this.http.post<CraftItem>('/api/admin/craft', req);
  }

  updateCraftItem(id: number, req: Omit<CraftItem, 'id'>): Observable<CraftItem> {
    return this.http.put<CraftItem>(`/api/admin/craft/${id}`, req);
  }

  deleteCraftItem(id: number): Observable<void> {
    return this.http.delete<void>(`/api/admin/craft/${id}`);
  }

  getMessages(): Observable<ContactMessage[]> {
    return this.http.get<ContactMessage[]>('/api/admin/messages');
  }

  toggleMessageRead(id: number, isRead: boolean): Observable<ContactMessage> {
    return this.http.patch<ContactMessage>(`/api/admin/messages/${id}/read`, { isRead });
  }

  deleteMessage(id: number): Observable<void> {
    return this.http.delete<void>(`/api/admin/messages/${id}`);
  }

  uploadMedia(file: File): Observable<{ url: string }> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<{ url: string }>('/api/admin/uploads', form);
  }
}
