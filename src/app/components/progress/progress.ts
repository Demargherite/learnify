import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Analytics, AnalyticsService, RecentSession } from '../../services/analytics';

@Component({
  selector: 'app-progress',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './progress.html',
  styleUrl: './progress.css',
})
export class Progress implements OnInit {
  private analyticsService = inject(AnalyticsService);
  analytics = signal<Analytics | null>(null);
  loading = signal(false);
  error = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.analyticsService.getAnalytics().subscribe({
      next: analytics => {
        this.analytics.set(analytics);
        this.loading.set(false);
      },
      error: err => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Unable to load progress analytics.');
      }
    });
  }

  get totalSessions() { return this.analytics()?.totalSessions ?? 0; }
  get completedSessions() { return this.analytics()?.completedSessions ?? 0; }
  get pendingSessions() { return this.analytics()?.pendingSessions ?? 0; }
  get progressPercentage() { return this.analytics()?.progressPercentage ?? 0; }
  get completedPercentage() { return this.progressPercentage; }
  get pendingPercentage() { return this.totalSessions === 0 ? 0 : 100 - this.progressPercentage; }
  get recentSessions(): RecentSession[] { return this.analytics()?.recentSessions ?? []; }

  weeklyActivity = computed(() => {
    const data = this.analytics()?.weeklyActivity ?? [];
    const counts = new Map(data.map(item => [item.activityDate, item.total]));
    const result = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);
      const key = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0')
      ].join('-');
      result.push({ label: days[date.getDay()], date, count: counts.get(key) ?? 0 });
    }
    return result;
  });

  get maxWeeklyActivity() {
    return Math.max(1, ...this.weeklyActivity().map(day => day.count));
  }

  get totalWeeklyActivity() {
    return this.weeklyActivity().reduce((total, day) => total + day.count, 0);
  }
}
