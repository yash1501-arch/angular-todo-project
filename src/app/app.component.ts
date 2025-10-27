import { Component, signal, WritableSignal, computed } from '@angular/core';
import { NgClass } from '@angular/common';

interface TodoItem {
  id: number;
  text: string;
  completed: boolean;
}
@Component({
  selector: 'app-root',
  standalone: true,

  imports: [NgClass],

  template: `
    <script src="https://cdn.tailwindcss.com"></script>

    <div class="w-full max-w-lg bg-white shadow-2xl rounded-xl p-8 space-y-6">
      <!-- Header -->
      <h1 class="text-4xl font-extrabold text-gray-900 text-center mb-6">
        Angular To-Do List
      </h1>

      <!-- Input Area -->
      <div class="flex space-x-3">
        <input
          [value]="newTaskText()"
          (input)="updateNewTask($event)"
          (keydown.enter)="addTodo()"
          type="text"
          placeholder="What needs to be done?"
          class="flex-grow px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          (click)="addTodo()"
          [disabled]="newTaskText().trim() === ''"
          class="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 transition"
        >
          Add Task
        </button>
      </div>

      <!-- List Rendering Area -->
      <div class="space-y-3 pt-4">
        @if (todos().length === 0) {
          <p class="text-center text-gray-500 italic py-4">
            You are all caught up! Add a new task above.
          </p>
        } @else {
          @for (todo of todos(); track todo.id) {
            <div class="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
              <input
                type="checkbox"
                [checked]="todo.completed"
                (change)="toggleCompletion(todo.id)"
                class="w-5 h-5 text-blue-500 cursor-pointer"
              />
              <span
                class="flex-grow ml-4 text-gray-800 text-lg select-none"
                [ngClass]="{ 'line-through text-gray-400': todo.completed }"
              >
                {{ todo.text }}
              </span>
              <button
                (click)="deleteTodo(todo.id)"
                class="px-3 py-1 text-red-500 hover:bg-red-100 rounded transition"
                title="Delete Task"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
              </button>
            </div>
          }
        }
      </div>

      <p class="text-center text-sm text-gray-600 pt-4 border-t border-gray-100">
        You have {{ remainingTasks() }} task(s) remaining.
      </p>
    </div>
  `,
  styles: [],
})
export class App {
  todos: WritableSignal<TodoItem[]> = signal([]);

  newTaskText: WritableSignal<string> = signal('');

  remainingTasks = computed(() => {
    return this.todos().filter(todo => !todo.completed).length;
  });

  constructor() {
    this.todos.set([
      { id: Date.now(), text: 'Learn Angular Signals (The modern way!)', completed: false },
      { id: Date.now() + 1, text: 'Build a single-file Angular app', completed: true },
    ]);
  }

  updateNewTask(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    this.newTaskText.set(inputElement.value); 
  }

  addTodo(): void {
    const text = this.newTaskText().trim();
    if (!text) { return; }

    this.todos.update(currentTodos => [
      ...currentTodos, 
      {
        id: Date.now(), 
        text: text,
        completed: false,
      },
    ]);

    this.newTaskText.set(''); 
  }

  toggleCompletion(id: number): void {
    this.todos.update(currentTodos =>
      currentTodos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }

  deleteTodo(id: number): void {
    this.todos.update(currentTodos =>
      currentTodos.filter(todo => todo.id !== id)
    );
  }
}
