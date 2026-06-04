import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  SessionRepository,
  CreateSessionData,
} from '../repositories/session.repository';
import { Session } from '@prisma/client';
import * as crypto from 'crypto';

export interface SessionInfo {
  deviceInfo?: string;
  ipAddress?: string;
  location?: string;
}

@Injectable()
export class SessionService {
  constructor(
    private sessionRepository: SessionRepository,
    private configService: ConfigService,
  ) {}

  async createSession(
    userId: string,
    sessionInfo?: SessionInfo,
  ): Promise<Session> {
    const sessionToken = this.generateSessionToken();
    const expiresAt = this.getSessionExpiration();

    const sessionData: CreateSessionData = {
      userId,
      sessionToken,
      expiresAt,
      ...sessionInfo,
    };

    return this.sessionRepository.create(sessionData);
  }

  async findActiveSession(sessionToken: string): Promise<Session | null> {
    const session = await this.sessionRepository.findByToken(sessionToken);

    if (!session || !session.isActive || session.expiresAt < new Date()) {
      return null;
    }

    return session;
  }

  async updateSessionActivity(sessionToken: string): Promise<boolean> {
    try {
      const result =
        await this.sessionRepository.updateLastActivity(sessionToken);
      return result !== null;
    } catch (error) {
      console.error('Failed to update session activity:', error);
      return false;
    }
  }

  async getUserSessions(userId: string): Promise<Session[]> {
    return this.sessionRepository.findActiveByUserId(userId);
  }

  async deactivateSession(sessionToken: string): Promise<boolean> {
    const result = await this.sessionRepository.deactivateByToken(sessionToken);
    return result !== null;
  }

  async deactivateAllUserSessions(userId: string): Promise<void> {
    await this.sessionRepository.deactivateAllByUserId(userId);
  }

  async deleteSession(sessionToken: string): Promise<void> {
    await this.sessionRepository.deleteByToken(sessionToken);
  }

  async deleteAllUserSessions(userId: string): Promise<void> {
    await this.sessionRepository.deleteAllByUserId(userId);
  }

  async cleanupExpiredSessions(): Promise<void> {
    await this.sessionRepository.deleteExpired();
  }

  async validateSessionLimit(userId: string): Promise<boolean> {
    const maxSessions = parseInt(
      this.configService.get<string>('MAX_SESSIONS_PER_USER', '5'),
    );

    const activeSessionCount =
      await this.sessionRepository.countActiveByUserId(userId);

    return activeSessionCount < maxSessions;
  }

  async enforceSessionLimit(userId: string): Promise<void> {
    const maxSessions = parseInt(
      this.configService.get<string>('MAX_SESSIONS_PER_USER', '5'),
    );

    const activeSessions =
      await this.sessionRepository.findActiveByUserId(userId);

    if (activeSessions.length >= maxSessions) {
      const sessionsToDeactivate = activeSessions
        .sort((a, b) => a.lastActivity.getTime() - b.lastActivity.getTime())
        .slice(0, activeSessions.length - maxSessions + 1);

      for (const session of sessionsToDeactivate) {
        await this.sessionRepository.deactivateByToken(session.sessionToken);
      }
    }
  }

  private generateSessionToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  private getSessionExpiration(): Date {
    const sessionDurationDays = parseInt(
      this.configService.get<string>('SESSION_DURATION_DAYS', '30'),
    );

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + sessionDurationDays);

    return expiresAt;
  }

  async getSessionStats(userId: string): Promise<{
    totalSessions: number;
    activeSessions: number;
    lastActivity: Date | null;
  }> {
    const sessions = await this.sessionRepository.findByUserId(userId);
    const activeSessions = sessions.filter(
      (session) => session.isActive && session.expiresAt > new Date(),
    );

    const lastActivity =
      sessions.length > 0
        ? sessions.reduce(
            (latest, session) =>
              session.lastActivity > latest ? session.lastActivity : latest,
            sessions[0].lastActivity,
          )
        : null;

    return {
      totalSessions: sessions.length,
      activeSessions: activeSessions.length,
      lastActivity,
    };
  }

  async validateSession(sessionToken: string): Promise<Session | null> {
    const session = await this.sessionRepository.findByToken(sessionToken);

    if (!session) {
      return null;
    }

    return session;
  }
}
