import { Component, signal, OnInit } from '@angular/core';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NgClass, NgFor, NgIf, FormsModule],
  template: `
    <div class="container">
      <h1>{{ title() }}</h1>
      
      <div class="input-section">
        <input 
          [(ngModel)]="newTodoText" 
          (keyup.enter)="addTodo()"
          type="text" 
          placeholder="Add a new task..."
          class="todo-input"
        />
        <button (click)="addTodo()" class="add-btn">Add</button>
      </div>

      <div class="stats">
        <p>Total: {{ todos().length }} | Completed: {{ completedCount() }}</p>
      </div>

      <ul class="todo-list">
        <li *ngFor="let todo of todos()" [ngClass]="{ completed: todo.completed }">
          <input 
            type="checkbox" 
            [checked]="todo.completed" 
            (change)="toggleTodo(todo.id)"
            class="checkbox"
          />
          <span class="todo-text">{{ todo.text }}</span>
          <button (click)="deleteTodo(todo.id)" class="delete-btn">Delete</button>
        </li>
      </ul>

      <div *ngIf="todos().length === 0" class="empty-message">
        <p>No tasks yet. Add one to get started!</p>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      font-family: Arial, sans-serif;
    }

    h1 {
      text-align: center;
      color: #333;
    }

    .input-section {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
    }

    .todo-input {
      flex: 1;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 16px;
    }

    .add-btn {
      padding: 10px 20px;
      background-color: #4CAF50;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
    }

    .add-btn:hover {
      background-color: #45a049;
    }

    .stats {
      text-align: center;
      color: #666;
      margin-bottom: 20px;
    }

    .todo-list {
      list-style: none;
      padding: 0;
    }

    li {
      display: flex;
      align-items: center;
      padding: 12px;
      border: 1px solid #ddd;
      margin-bottom: 8px;
      border-radius: 4px;
      background-color: #f9f9f9;
    }

    li.completed {
      background-color: #e8f5e9;
    }

    .checkbox {
      margin-right: 12px;
      cursor: pointer;
    }

    .todo-text {
      flex: 1;
      cursor: pointer;
    }

    li.completed .todo-text {
      text-decoration: line-through;
      color: #999;
    }

    .delete-btn {
      padding: 5px 10px;
      background-color: #f44336;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }

    .delete-btn:hover {
      background-color: #da190b;
    }

    .empty-message {
      text-align: center;
      color: #999;
      padding: 40px;
    }
  `],
},)
export class App implements OnInit {
  protected readonly title = signal('To-Do List App');
  protected todos = signal<Todo[]>([]);
  protected newTodoText = '';
  private nextId = signal(1);
  private readonly STORAGE_KEY = 'todos';
  private readonly ID_KEY = 'nextId';

  ngOnInit() {
    this.loadFromLocalStorage();
  }

  private loadFromLocalStorage() {
    const savedTodos = localStorage.getItem(this.STORAGE_KEY);
    const savedId = localStorage.getItem(this.ID_KEY);
    
    if (savedTodos) {
      try {
        this.todos.set(JSON.parse(savedTodos));
      } catch (e) {
        console.error('Error loading todos from localStorage', e);
      }
    }
    
    if (savedId) {
      try {
        this.nextId.set(parseInt(savedId, 10));
      } catch (e) {
        console.error('Error loading nextId from localStorage', e);
      }
    }
  }

  private saveToLocalStorage() {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.todos()));
    localStorage.setItem(this.ID_KEY, this.nextId().toString());
  }

  protected completedCount() {
    return this.todos().filter(t => t.completed).length;
  }

  protected addTodo() {
    if (this.newTodoText.trim()) {
      const newTodo: Todo = {
        id: this.nextId(),
        text: this.newTodoText,
        completed: false
      };
      this.todos.set([...this.todos(), newTodo]);
      this.nextId.set(this.nextId() + 1);
      this.saveToLocalStorage();
      this.newTodoText = '';
    }
  }

  protected toggleTodo(id: number) {
    this.todos.update(todos => 
      todos.map(todo => 
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
    this.saveToLocalStorage();
  }

  protected deleteTodo(id: number) {
    this.todos.update(todos => todos.filter(todo => todo.id !== id));
    this.saveToLocalStorage();
  }
}
