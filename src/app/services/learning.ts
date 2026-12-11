import { Injectable, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { LearningSession, SessionsService } from './sessions';
import { LearningNote, NotesService } from './notes';

export type { LearningSession } from './sessions';
export type { LearningNote } from './notes';

@Injectable({ providedIn: 'root' })
export class LearningService {
  private sessionsService = inject(SessionsService);
  private notesService = inject(NotesService);
  private platformId = inject(PLATFORM_ID);

  sessions = signal<LearningSession[]>([]);
  notes = signal<LearningNote[]>([]);
  loading = signal(false);
  error = signal('');

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadSessions();
      this.loadNotes();
    }
  }

  loadSessions(): void {
    this.sessionsService.getSessions().subscribe({
      next: sessions => this.sessions.set(sessions),
      error: err => this.error.set(this.message(err, 'Unable to load learning sessions.'))
    });
  }

  loadNotes(): void {
    this.notesService.getNotes().subscribe({
      next: notes => this.notes.set(notes),
      error: err => this.error.set(this.message(err, 'Unable to load learning notes.'))
    });
  }

  addSession(title: string, description: string): void {
    this.sessionsService.createSession(title, description).subscribe({
      next: () => this.loadSessions(),
      error: err => this.error.set(this.message(err, 'Unable to create the session.'))
    });
  }

  updateSession(id: number, title: string, description: string): void {
    this.sessionsService.updateSession(id, title, description).subscribe({
      next: () => this.loadSessions(),
      error: err => this.error.set(this.message(err, 'Unable to update the session.'))
    });
  }

  toggleSession(id: number): void {
    const session = this.sessions().find(item => item.id === id);
    if (!session) return;
    this.sessionsService.updateSessionCompletion(id, !session.completed).subscribe({
      next: () => this.loadSessions(),
      error: err => this.error.set(this.message(err, 'Unable to update session status.'))
    });
  }

  deleteSession(id: number): void {
    this.sessionsService.deleteSession(id).subscribe({
      next: () => this.loadSessions(),
      error: err => this.error.set(this.message(err, 'Unable to delete the session.'))
    });
  }

  addNote(title: string, content: string): void {
    this.notesService.createNote(title, content).subscribe({
      next: () => this.loadNotes(),
      error: err => this.error.set(this.message(err, 'Unable to create the note.'))
    });
  }

  updateNote(id: number, title: string, content: string): void {
    this.notesService.updateNote(id, title, content).subscribe({
      next: () => this.loadNotes(),
      error: err => this.error.set(this.message(err, 'Unable to update the note.'))
    });
  }

  deleteNote(id: number): void {
    this.notesService.deleteNote(id).subscribe({
      next: () => this.loadNotes(),
      error: err => this.error.set(this.message(err, 'Unable to delete the note.'))
    });
  }

  toggleFavorite(id: number): void {
    const note = this.notes().find(item => item.id === id);
    if (!note) return;
    this.notesService.updateNoteStatus(id, { favorite: !note.favorite }).subscribe({
      next: () => this.loadNotes(),
      error: err => this.error.set(this.message(err, 'Unable to update the note.'))
    });
  }

  togglePinned(id: number): void {
    const note = this.notes().find(item => item.id === id);
    if (!note) return;
    this.notesService.updateNoteStatus(id, { pinned: !note.pinned }).subscribe({
      next: () => this.loadNotes(),
      error: err => this.error.set(this.message(err, 'Unable to update the note.'))
    });
  }

  private message(error: any, fallback: string): string {
    return error?.error?.message || fallback;
  }
}
