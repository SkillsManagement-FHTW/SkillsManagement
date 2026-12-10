import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { API_CONFIG } from '../../config/api.config';
import { SurveyDraft } from '../../../models/survey-draft.model';

@Injectable({ providedIn: 'root' })
export class SurveyService {
  constructor(private readonly http: HttpClient, private readonly auth: AuthService) {}

  getMine(): Observable<SurveyDraft[]> {
    return this.http.get<SurveyDraft[]>(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.surveys.all}`, { headers: this.headers() });
  }

  getAvailable(): Observable<SurveyDraft[]> {
    return this.http.get<SurveyDraft[]>(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.surveys.available}`, { headers: this.headers() });
  }

  getAvailableById(id: string): Observable<any> {
    return this.http.get<any>(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.surveys.available}/${id}`, { headers: this.headers() });
  }

  submitResponse(id: string, answers: Array<{ questionId: string; value: unknown }>): Observable<{ submittedAt: string }> {
    return this.http.post<{ submittedAt: string }>(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.surveys.responses(id)}`, { answers }, { headers: this.headers() });
  }

  create(draft: Omit<SurveyDraft, '_id' | 'status' | 'createdAt'>): Observable<SurveyDraft> {
    return this.http.post<SurveyDraft>(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.surveys.create}`, draft, { headers: this.headers() });
  }

  publish(id: string): Observable<SurveyDraft> {
    return this.http.post<SurveyDraft>(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.surveys.publish(id)}`, {}, { headers: this.headers() });
  }

  update(id: string, draft: Partial<SurveyDraft>): Observable<SurveyDraft> {
    return this.http.put<SurveyDraft>(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.surveys.update(id)}`, draft, { headers: this.headers() });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.surveys.delete(id)}`, { headers: this.headers() });
  }

  close(id: string): Observable<SurveyDraft> {
    return this.http.post<SurveyDraft>(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.surveys.close(id)}`, {}, { headers: this.headers() });
  }

  getResponses(id: string): Observable<Array<{ respondent?: unknown; answers: Array<{ questionId: string; value: unknown }>; submittedAt: string }>> {
    return this.http.get<Array<{ respondent?: unknown; answers: Array<{ questionId: string; value: unknown }>; submittedAt: string }>>(
      `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.surveys.responses(id)}`, { headers: this.headers() });
  }

  private headers(): HttpHeaders {
    const token = this.auth.currentUserValue?.token;
    return new HttpHeaders({ Authorization: `Bearer ${token ?? ''}` });
  }
}
