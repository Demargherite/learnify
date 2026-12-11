import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from '../core/config/api.config';

export interface RecentSession {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  createdAt: Date | null;
}

export interface WeeklyActivity {
  activityDate: string;
  total: number;
}

export interface Analytics {
  totalSessions: number;
  completedSessions: number;
  pendingSessions: number;
  progressPercentage: number;
  totalNotes: number;
  weeklyActivity: WeeklyActivity[];
  recentSessions: RecentSession[];
}

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private http = inject(HttpClient);

  getAnalytics(): Observable<Analytics> {
    return this.http.get<{ success: boolean; analytics: any }>(`${API_BASE_URL}/analytics`).pipe(
      map(response => {
        const data = response.analytics;
        return {
          totalSessions: Number(data.totalSessions ?? 0),
          completedSessions: Number(data.completedSessions ?? 0),
          pendingSessions: Number(data.pendingSessions ?? 0),
          progressPercentage: Number(data.progressPercentage ?? 0),
          totalNotes: Number(data.totalNotes ?? 0),
          weeklyActivity: (data.weeklyActivity ?? []).map((item: any) => ({
            activityDate: String(item.activityDate),
            total: Number(item.total ?? 0)
          })),
          recentSessions: (data.recentSessions ?? []).map((session: any) => ({
            id: Number(session.session_id),
            title: session.title,
            description: session.description ?? '',
            completed: Boolean(Number(session.completed)),
            createdAt: session.created_at ? new Date(session.created_at) : null
          }))
        };
      })
    );
  }
}
