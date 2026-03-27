import { Injectable } from '@nestjs/common';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  private readonly users = new Map<string, User>();

  async create(data: Partial<User> & { email: string; username: string; passwordHash: string }): Promise<User> {
    const user: User = {
      id: this.generateId(),
      username: data.username,
      email: data.email,
      passwordHash: data.passwordHash,
      role: data.role || 'user',
      balance: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(user.id, user);
    console.log(`[UsersService] Created user: ${user.email} (${user.id})`);
    return user;
  }

  async findById(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.email === email);
  }

  async findByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  async updateBalance(userId: string, balance: number): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.balance = balance;
      user.updatedAt = new Date();
    }
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
  }
}
