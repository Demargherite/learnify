import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TaskService {

  tasks = signal([
    { id: 1, name: 'Learn Angular', completed: false },
    { id: 2, name: 'Practice TypeScript', completed: false },
    { id: 3, name: 'Build a project', completed: true }
  ]);

  getTasks() {
    return this.tasks();
  }

  // Delete a task
  deleteTask(id: number) {
    this.tasks.update(tasks =>
      tasks.filter(task => task.id !== id)
    );
  }

  // Add a task
  addTask(name: string) {
    this.tasks.update(tasks => [
      ...tasks,
      {
        id: Date.now(),
        name: name,
        completed: false
      }
    ]);
  }

  // Edit a task name
updateTask(id: number, newName: string) {
  const trimmedName = newName.trim();

  if (!trimmedName) return;

  this.tasks.update(tasks =>
    tasks.map(task =>
      task.id === id
        ? { ...task, name: trimmedName }
        : task
    )
  );
}
  // Update task completion status
  toggleTask(id: number) {
    this.tasks.update(tasks =>
      tasks.map(task =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }
}
