import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from '../core/config/api.config';

export interface LearningNote {
  id: number;
  title: string;
  content: string;
  favorite: boolean;
  pinned: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
}

interface NoteApiRow {
  note_id: number;
  title: string;
  content: string;
  favorite: boolean | number;
  pinned: boolean | number;
  created_at?: string | null;
  updated_at?: string | null;
}

@Injectable({ providedIn: 'root' })
export class NotesService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${API_BASE_URL}/notes`;

  getNotes(): Observable<LearningNote[]> {
    return this.http.get<{ success: boolean; notes: NoteApiRow[] }>(this.apiUrl).pipe(
      map(response => (response.notes ?? []).map(note => this.mapNote(note)))
    );
  }

  getNote(id: number): Observable<LearningNote> {
    return this.http.get<{ success: boolean; note: NoteApiRow }>(`${this.apiUrl}/${id}`).pipe(
      map(response => this.mapNote(response.note))
    );
  }

  createNote(title: string, content: string): Observable<unknown> {
    return this.http.post(`${this.apiUrl}`, { title, content });
  }

  updateNote(id: number, title: string, content: string): Observable<unknown> {
    return this.http.put(`${this.apiUrl}/${id}`, { title, content });
  }

  updateNoteStatus(id: number, status: { favorite?: boolean; pinned?: boolean }): Observable<unknown> {
    return this.http.patch(`${this.apiUrl}/${id}/status`, status);
  }

  deleteNote(id: number): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  private mapNote(note: NoteApiRow): LearningNote {
    return {
      id: Number(note.note_id),
      title: note.title,
      content: note.content,
      favorite: Boolean(Number(note.favorite)),
      pinned: Boolean(Number(note.pinned)),
      createdAt: note.created_at ? new Date(note.created_at) : null,
      updatedAt: note.updated_at ? new Date(note.updated_at) : null
    };
  }
}
