import {
  Component,
  inject,
  signal,
  computed
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import {
  LearningService,
  LearningSession
} from '../../services/learning';

@Component({
  selector: 'app-learning-sessions',
  imports: [FormsModule],
  templateUrl: './learning-sessions.html',
  styleUrl: './learning-sessions.css',
})
export class LearningSessions {

  learningService = inject(LearningService);
  get learningError() { return this.learningService.error(); }

  sessions = this.learningService.sessions;

  // Form fields
  newTitle = '';
  newDescription = '';

  // Search and filter
  searchTerm = signal('');
  activeFilter = signal<'all' | 'completed' | 'pending'>('all');

  // Editing
  editingId = signal<number | null>(null);
  editTitle = '';
  editDescription = '';

  // Filtered sessions
  filteredSessions = computed(() => {

    const search = this.searchTerm().toLowerCase().trim();
    const filter = this.activeFilter();

    return this.sessions().filter(session => {

      const matchesSearch =
        session.title.toLowerCase().includes(search) ||
        session.description.toLowerCase().includes(search);

      const matchesFilter =
        filter === 'all' ||
        (filter === 'completed' && session.completed) ||
        (filter === 'pending' && !session.completed);

      return matchesSearch && matchesFilter;
    });
  });

  // Statistics
  get totalSessions() {
    return this.sessions().length;
  }

  get completedSessions() {
    return this.sessions().filter(session => session.completed).length;
  }

  get pendingSessions() {
    return this.totalSessions - this.completedSessions;
  }

  get progressPercentage() {
    if (this.totalSessions === 0) return 0;

    return Math.round(
      (this.completedSessions / this.totalSessions) * 100
    );
  }

  // ADD SESSION
  addSession() {

    if (!this.newTitle.trim()) return;

    this.learningService.addSession(
      this.newTitle,
      this.newDescription
    );

    this.newTitle = '';
    this.newDescription = '';
  }

  // START EDITING
  startEditing(session: LearningSession) {
    this.editingId.set(session.id);
    this.editTitle = session.title;
    this.editDescription = session.description;
  }

  // SAVE EDITED SESSION
  saveEdit() {

    const id = this.editingId();

    if (id === null || !this.editTitle.trim()) return;

    this.learningService.updateSession(
      id,
      this.editTitle,
      this.editDescription
    );

    this.cancelEdit();
  }

  // CANCEL EDITING
  cancelEdit() {
    this.editingId.set(null);
    this.editTitle = '';
    this.editDescription = '';
  }

  // DELETE SESSION
  deleteSession(id: number) {

    this.learningService.deleteSession(id);

    if (this.editingId() === id) {
      this.cancelEdit();
    }
  }

  // TOGGLE COMPLETION
  toggleSession(id: number) {
    this.learningService.toggleSession(id);
  }

  // CHANGE FILTER
  setFilter(filter: 'all' | 'completed' | 'pending') {
    this.activeFilter.set(filter);
  }

  // TRACK BY SESSION ID
  trackSession(index: number, session: LearningSession) {
    return session.id;
  }
}
