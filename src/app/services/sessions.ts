import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from '../core/config/api.config';

export interface LearningSession {
  id: number;
  userId: number;
  title: string;
  description: string;
  completed: boolean;
  createdAt: Date | null;
}

interface SessionApiRow {
  session_id: number;
  user_id: number;
  title: string;
  description: string;
  completed: boolean | number;
  created_at?: string | null;
}

@Injectable({ providedIn: 'root' })
export class SessionsService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${API_BASE_URL}/sessions`;

  getSessions(): Observable<LearningSession[]> {
    return this.http.get<{ success: boolean; sessions: SessionApiRow[] }>(this.apiUrl).pipe(
      map(response => (response.sessions ?? []).map(session => this.mapSession(session)))
    );
  }

  getSession(id: number): Observable<LearningSession> {
    return this.http.get<{ success: boolean; session: SessionApiRow }>(`${this.apiUrl}/${id}`).pipe(
      map(response => this.mapSession(response.session))
    );
  }

  createSession(title: string, description: string): Observable<unknown> {
    return this.http.post(this.apiUrl, { title, description });
  }

  updateSession(id: number, title: string, description: string): Observable<unknown> {
    return this.http.put(`${this.apiUrl}/${id}`, { title, description });
  }

  updateSessionCompletion(id: number, completed: boolean): Observable<unknown> {
    return this.http.patch(`${this.apiUrl}/${id}/completion`, { completed });
  }

  deleteSession(id: number): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  private mapSession(session: SessionApiRow): LearningSession {
    return {
      id: Number(session.session_id),
      userId: Number(session.user_id),
      title: session.title,
      description: session.description ?? '',
      completed: Boolean(Number(session.completed)),
      createdAt: session.created_at ? new Date(session.created_at) : null
    };
  }
}
