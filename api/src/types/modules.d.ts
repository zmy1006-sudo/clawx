declare module 'bcrypt' {
  export function hash(data: string, saltRounds: number): Promise<string>;
  export function compare(data: string, encrypted: string): Promise<boolean>;
  export function genSalt(rounds?: number): Promise<string>;
}

declare module 'passport-jwt' {
  import { Strategy as PassportStrategy } from 'passport';
  export interface StrategyOptions {
    jwtFromRequest: any;
    ignoreExpiration?: boolean;
    secretOrKey: string;
    secretOrKeyProvider?: any;
  }
  export class Strategy extends PassportStrategy {
    constructor(options: StrategyOptions, verify: (payload: any, done: (err: any, user?: any) => void) => void);
  }
  export function ExtractJwt(): any;
  export namespace ExtractJwt {
    function fromAuthHeaderAsBearerToken(): any;
  }
}
