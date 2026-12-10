import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { API_CONFIG } from '../../config/api.config';
import { SurveyTargetAudience } from '../../../models/survey-draft.model';

export interface InformationRecipientStatus {
  _id: string;
  status: 'open' | 'read' | 'expired';
  recipient: { username: string; firstName: string; lastName: string; email: string };
  createdAt: string;
}

export interface InformationGroupStatus {
  groupId: string;
  title: string;
  description: string;
  createdAt: string;
  recipients: InformationRecipientStatus[];
}

@Injectable({ providedIn: 'root' })
export class InformationService {
  constructor(private readonly http: HttpClient, private readonly auth: AuthService) {}

  create(data: { title: string; description: string; targetAudience: SurveyTargetAudience }): Observable<{ groupId: string }> {
    return this.http.post<{ groupId: string }>(
      `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.notifications.createInformation}`,
      data,
      { headers: this.headers() }
    );
  }

  getStatus(groupId: string): Observable<InformationRecipientStatus[]> {
    return this.http.get<InformationRecipientStatus[]>(
      `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.notifications.informationStatus(groupId)}`,
      { headers: this.headers() }
    );
  }

  getMine(): Observable<InformationGroupStatus[]> {
    return this.http.get<InformationGroupStatus[]>(
      `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.notifications.informationMine}`,
      { headers: this.headers() }
    );
  }

  private headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.currentUserValue?.token ?? ''}` });
  }
}
