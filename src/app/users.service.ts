import { Injectable, computed, signal, effect } from '@angular/core';

export type FilterType = 'all' | 'active' | 'inactive';

export interface User {
  id: number;
  name: string;
  email: string;
  active: boolean;
}

@Injectable({ providedIn: 'root' })
export class UsersService {
  readonly users = signal<User[]>([
    {
      id: 1,
      name: 'Иван Петров',
      email: 'ivan.petrov@example.com',
      active: true,
    },
    {
      id: 2,
      name: 'Мария Сидорова',
      email: 'maria.sidorova@example.com',
      active: false,
    },
    {
      id: 3,
      name: 'Алексей Смирнов',
      email: 'alexey.smirnov@example.com',
      active: true,
    },
    {
      id: 4,
      name: 'Анна Иванова',
      email: 'anna.ivanova@example.com',
      active: false,
    },
    {
      id: 5,
      name: 'Павел Кузнецов',
      email: 'pavel.kuznetsov@example.com',
      active: true,
    },
  ]);

  readonly searchTerm = signal<string>('');
  readonly filter = signal<FilterType>('all');
  readonly selectedEmail = signal<string | null>(null);

  readonly filteredUsers = computed<User[]>(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const filter = this.filter();
    const byName = (u: User) => u.name.toLowerCase().includes(term);
    const byStatus = (u: User) =>
      filter === 'all' || (filter === 'active' ? u.active : !u.active);
    return this.users().filter((u) => byName(u) && byStatus(u));
  });

  // Clear selected email when user starts typing or changes filter
  private readonly _clearSelectionOnQueryChange = effect(
    () => {
      // Read dependencies
      this.searchTerm();
      this.filter();
      // Skip initial run to avoid clearing on startup
      if (this._hasInitialized) {
        this.selectedEmail.set(null);
      } else {
        this._hasInitialized = true;
      }
    },
    { allowSignalWrites: true }
  );

  private _hasInitialized = false;

  selectUser(user: User): void {
    this.selectedEmail.set(user?.email ?? null);
  }

  addUser(newUser: Omit<User, 'id'>): void {
    const nextId = (this.users().at(-1)?.id ?? 0) + 1;
    const user: User = { id: nextId, ...newUser };
    this.users.update((list) => [...list, user]);
  }

  removeUser(id: number): void {
    this.users.update((list) => list.filter((u) => u.id !== id));
    if (
      this.selectedEmail() &&
      !this.users().some((u) => u.email === this.selectedEmail())
    ) {
      this.selectedEmail.set(null);
    }
  }

  toggleActive(id: number): void {
    this.users.update((list) =>
      list.map((u) => (u.id === id ? { ...u, active: !u.active } : u))
    );
  }
}
