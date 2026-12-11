import { FormsModule } from '@angular/forms';
import { Component, inject } from '@angular/core';
import { TaskService } from '../../services/task';

@Component({
  selector: 'app-task-list',
  imports: [FormsModule],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
})
export class TaskList {

  

  taskService = inject(TaskService);

  tasks = this.taskService.tasks;
  newTask = '';

  addTask(name: string) {
    const trimmedName = name.trim();

    if (trimmedName) {
      this.taskService.addTask(trimmedName);
    }
  }

  editTask(taskId: number, currentName: string) {
  const newName = prompt('Enter the new task name:', currentName);

  if (newName !== null) {
    this.taskService.updateTask(taskId, newName);
  }
}

}
