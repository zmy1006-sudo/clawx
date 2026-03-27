import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../user/user.service';
import { WalletsService } from '../wallet/wallet.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly walletsService: WalletsService,
    private readonly jwtService: JwtService,
  ) {}

  async register(username: string, email: string, password: string) {
    // Check existing
    const existingEmail = await this.usersService.findByEmail(email);
    if (existingEmail) throw new ConflictException('邮箱已被注册', { cause: { context: 'register' } });

    const existingUsername = await this.usersService.findByUsername(username);
    if (existingUsername) throw new ConflictException('用户名已被注册', { cause: { context: 'register' } });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.usersService.create({ username, email, passwordHash });

    // 创建钱包（余额=0）
    const wallet = this.walletsService.create(user.id);
    console.log(`[AuthService] Registered user ${user.email} with wallet ${wallet.id}`);

    const token = this.generateToken(user);
    return { user: this.sanitizeUser(user), token };
  }

  async login(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('邮箱或密码错误', { cause: { context: 'login' } });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('邮箱或密码错误', { cause: { context: 'login' } });
    }

    const token = this.generateToken(user);
    console.log(`[AuthService] User ${user.email} logged in`);
    return { user: this.sanitizeUser(user), token };
  }

  private generateToken(user: { id: string; username: string; role: string }) {
    return this.jwtService.sign({
      sub: user.id,
      username: user.username,
      role: user.role,
    });
  }

  private sanitizeUser(user: { id: string; username: string; email: string; role: string; balance: number; isActive: boolean; createdAt: Date }) {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };
  }
}
