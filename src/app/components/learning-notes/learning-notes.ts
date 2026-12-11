import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { LearningService } from '../../services/learning';

@Component({
  selector: 'app-learning-notes',
  imports: [FormsModule, DatePipe],
  templateUrl: './learning-notes.html',
  styleUrl: './learning-notes.css',
})
export class LearningNotes {

  private learningService = inject(LearningService);
  get learningError() { return this.learningService.error(); }

  // Notes from Learning Service
  notes = this.learningService.notes;

  // New Note Form
  newTitle = '';
  newContent = '';

  // Search and Filter
  searchTerm = signal('');

  activeFilter = signal<'all' | 'pinned' | 'favorites'>('all');

  // Edit Note
  editingId = signal<number | null>(null);

  editTitle = '';
  editContent = '';

  // =====================================
  // FILTERED NOTES
  // =====================================

  filteredNotes = computed(() => {

    const search = this.searchTerm().toLowerCase().trim();

    const filter = this.activeFilter();

    return this.notes()

      .filter(note => {

        const matchesSearch =
          note.title.toLowerCase().includes(search) ||
          note.content.toLowerCase().includes(search);

        const matchesFilter =
          filter === 'all' ||
          (filter === 'pinned' && !!note.pinned) ||
          (filter === 'favorites' && !!note.favorite);

        return matchesSearch && matchesFilter;

      })

      .sort((a, b) => {

        if (!!a.pinned !== !!b.pinned) {
          return Number(!!b.pinned) - Number(!!a.pinned);
        }

        const bTime = b.updatedAt?.getTime() ?? b.id;
        const aTime = a.updatedAt?.getTime() ?? a.id;
        return bTime - aTime;

      });

  });

  // =====================================
  // STATISTICS
  // =====================================

  get totalNotes() {
    return this.notes().length;
  }

  get pinnedNotes() {
    return this.notes().filter(note => note.pinned).length;
  }

  get favoriteNotes() {
    return this.notes().filter(note => note.favorite).length;
  }

  // =====================================
  // ADD NOTE
  // =====================================

  addNote() {

    if (!this.newTitle.trim() || !this.newContent.trim()) {
      return;
    }

    this.learningService.addNote(
      this.newTitle.trim(),
      this.newContent.trim()
    );

    this.newTitle = '';
    this.newContent = '';

  }

  // =====================================
  // EDIT NOTE
  // =====================================

  startEditing(
    id: number,
    title: string,
    content: string
  ) {

    this.editingId.set(id);

    this.editTitle = title;
    this.editContent = content;

  }

  saveEdit(id: number) {

    if (!this.editTitle.trim() || !this.editContent.trim()) {
      return;
    }

    this.learningService.updateNote(
      id,
      this.editTitle.trim(),
      this.editContent.trim()
    );

    this.cancelEdit();

  }

  cancelEdit() {

    this.editingId.set(null);

    this.editTitle = '';
    this.editContent = '';

  }

  // =====================================
  // DELETE NOTE
  // =====================================

  deleteNote(id: number) {

    if (!this.isBrowser()) return;

    if (confirm('Are you sure you want to delete this note?')) {
      this.learningService.deleteNote(id);
    }

  }

  private isBrowser() {
    return typeof window !== 'undefined';
  }

  // =====================================
  // PIN AND FAVOURITE
  // =====================================

  toggleFavorite(id: number) {
    this.learningService.toggleFavorite(id);
  }

  togglePinned(id: number) {
    this.learningService.togglePinned(id);
  }

  // =====================================
  // FILTER
  // =====================================

  setFilter(filter: 'all' | 'pinned' | 'favorites') {
    this.activeFilter.set(filter);
  }

}
