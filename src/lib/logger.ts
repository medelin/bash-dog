import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getClientIp } from './rate-limit';
import { Prisma } from '@prisma/client';

// Log to database (async, optional)
export async function logToDatabase(request: NextRequest, statusCode: number, duration: number): Promise<void> {
  const ip = getClientIp(request);
  const method = request.method;
  const path = request.nextUrl.pathname;
  const userAgent = request.headers.get('user-agent') || 'unknown';
  const timestamp = new Date().toISOString();

  // Log to console (structured logging)
  console.log(JSON.stringify({
    type: 'request',
    timestamp,
    ip,
    method,
    path,
    statusCode,
    duration,
    userAgent,
  }));

  // Log sensitive endpoints to database (optional)
  const sensitiveEndpoints = ['/api/admin', '/api/auth', '/api/v1/quotes'];
  const isSensitive = sensitiveEndpoints.some(ep => path.startsWith(ep));

  if (isSensitive && process.env.LOG_TO_DATABASE === 'true') {
    try {
      await prisma.audit_logs.create({
        data: {
          id: `${timestamp}-${Math.random().toString(36).substring(2, 11)}`,
          action: `${method} ${path}`,
          entity: 'request',
          entityId: timestamp,
          metadata: {
            ip,
            statusCode,
            duration,
            userAgent,
          },
        },
      });
    } catch (error) {
      // Don't fail the request if logging fails
      console.error('Failed to log to database:', error);
    }
  }
}

interface AuditLogData {
  action: string;
  entity: string;
  entityId: string;
  userId?: string;
  metadata?: Record<string, unknown>;
}

export async function logAudit(data: AuditLogData): Promise<void> {
  try {
    await prisma.audit_logs.create({
      data: {
        id: `${new Date().toISOString()}-${Math.random().toString(36).substring(2, 11)}`,
        action: data.action,
        entity: data.entity,
        entityId: data.entityId,
        userId: data.userId,
        ...(data.metadata && { metadata: data.metadata as Prisma.InputJsonValue }),
      },
    });
  } catch (error) {
    console.error('Audit log error:', error);
  }
}

export function logRequest(
  request: NextRequest,
  statusCode: number = 200,
  duration: number = 0
): void {
  const ip = getClientIp(request);
  const method = request.method;
  const path = request.nextUrl.pathname;
  const userAgent = request.headers.get('user-agent') || 'unknown';
  const timestamp = new Date().toISOString();

  // Log to console (will be captured by systemd/journald)
  console.log(JSON.stringify({
    type: 'request',
    timestamp,
    ip,
    method,
    path,
    statusCode,
    duration,
    userAgent,
  }));
}

export function logSecurityEvent(
  event: string,
  request: NextRequest,
  metadata?: Record<string, unknown>
): void {
  const ip = getClientIp(request);
  const userAgent = request.headers.get('user-agent') || 'unknown';
  const timestamp = new Date().toISOString();

  console.warn(JSON.stringify({
    type: 'security',
    event,
    timestamp,
    ip,
    userAgent,
    ...metadata,
  }));
}

export function logError(
  error: Error,
  request: NextRequest,
  context?: Record<string, unknown>
): void {
  const ip = getClientIp(request);
  const path = request.nextUrl.pathname;
  const timestamp = new Date().toISOString();

  console.error(JSON.stringify({
    type: 'error',
    timestamp,
    ip,
    path,
    error: {
      message: error.message,
      stack: error.stack,
    },
    ...context,
  }));
}
