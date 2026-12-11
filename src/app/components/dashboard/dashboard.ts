import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Analytics, AnalyticsService, RecentSession } from '../../services/analytics';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private analyticsService = inject(AnalyticsService);
  analytics = signal<Analytics | null>(null);
  loading = signal(false);
  error = signal('');
  activeMetric = signal<'all' | 'completed' | 'pending'>('all');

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
        this.error.set(err?.error?.message || 'Unable to load dashboard analytics.');
      }
    });
  }

  get totalSessions() { return this.analytics()?.totalSessions ?? 0; }
  get completedSessions() { return this.analytics()?.completedSessions ?? 0; }
  get pendingSessions() { return this.analytics()?.pendingSessions ?? 0; }
  get progress() { return this.analytics()?.progressPercentage ?? 0; }
  get totalNotes() { return this.analytics()?.totalNotes ?? 0; }
  get recentSessions(): RecentSession[] { return this.analytics()?.recentSessions ?? []; }

  get selectedMetricValue() {
    if (this.activeMetric() === 'completed') return this.completedSessions;
    if (this.activeMetric() === 'pending') return this.pendingSessions;
    return this.totalSessions;
  }

  get selectedMetricLabel() {
    if (this.activeMetric() === 'completed') return 'Completed sessions';
    if (this.activeMetric() === 'pending') return 'Pending sessions';
    return 'Total learning sessions';
  }

  get chartData() {
    const total = Math.max(this.totalSessions, 1);
    return [
      { label: 'Completed', value: this.completedSessions, percentage: (this.completedSessions / total) * 100, color: 'completed' },
      { label: 'Pending', value: this.pendingSessions, percentage: (this.pendingSessions / total) * 100, color: 'pending' }
    ];
  }

  selectMetric(metric: 'all' | 'completed' | 'pending') {
    this.activeMetric.set(metric);
  }
}
