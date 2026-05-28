import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { TaskApiService } from './task-api.service';
import { Task, TaskStatus } from './task.model';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  tasks: Task[] = [];
  loading = false;
  errorMessage = '';

  newTask = {
    title: '',
    description: '',
    status: 'TODO' as TaskStatus,
    dueDateTime: '',
  };

  readonly statuses: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];

  constructor(private readonly taskApi: TaskApiService) {}

  ngOnInit(): void {
    this.fetchTasks();
  }

  fetchTasks(): void {
    this.loading = true;
    this.errorMessage = '';

    this.taskApi.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.loading = false;
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage = error.error?.error || 'Unable to load tasks.';
        this.loading = false;
      },
    });
  }

  createTask(): void {
    if (!this.newTask.title.trim() || !this.newTask.dueDateTime) {
      this.errorMessage = 'Title and due date/time are required.';
      return;
    }

    this.errorMessage = '';
    const payload = {
      title: this.newTask.title.trim(),
      description: this.newTask.description.trim() || undefined,
      status: this.newTask.status,
      dueDateTime: new Date(this.newTask.dueDateTime).toISOString(),
    };

    this.taskApi.createTask(payload).subscribe({
      next: () => {
        this.newTask = {
          title: '',
          description: '',
          status: 'TODO',
          dueDateTime: '',
        };
        this.fetchTasks();
      },
      error: (error: HttpErrorResponse) => {
        const apiErrors = error.error?.errors;
        this.errorMessage = Array.isArray(apiErrors)
          ? apiErrors.join(' ')
          : 'Unable to create task.';
      },
    });
  }

  updateStatus(task: Task, status: TaskStatus): void {
    this.errorMessage = '';
    this.taskApi.updateTaskStatus(task.id, status).subscribe({
      next: () => this.fetchTasks(),
      error: () => {
        this.errorMessage = 'Unable to update task status.';
      },
    });
  }

  deleteTask(taskId: number): void {
    this.errorMessage = '';
    this.taskApi.deleteTask(taskId).subscribe({
      next: () => this.fetchTasks(),
      error: () => {
        this.errorMessage = 'Unable to delete task.';
      },
    });
  }
}
