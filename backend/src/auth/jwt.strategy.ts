import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'doceria-super-secreta-2026',
    });
  }

  async validate(payload: { sub: string; email: string; perfil: string }) {
    return { id: payload.sub, email: payload.email, perfil: payload.perfil };
  }
}
