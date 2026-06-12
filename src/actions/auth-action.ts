'use server';
import argon2 from '@node-rs/argon2';
import type { Session, User } from 'lucia';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { headers } from 'next/headers';
import { lucia } from '@/lib/auth';
import { log } from '@/lib/logger';
import prisma from '@/lib/prisma';
import { clientIp, rateLimit } from '@/lib/rate-limit';

const logger = log('auth-action');

const PASSWORD_CONFIG = {
  memoryCost: 19456,
  timeCost: 2,
  outputLen: 32,
  parallelism: 1,
};

const validatePassword = (password: string): boolean => {
  return (
    typeof password === 'string' &&
    password.length >= 6 &&
    password.length <= 255
  );
};

const createSessionAndSetCookie = async (userId: number) => {
  'use server';
  const session = await lucia.createSession(userId, {});
  const sessionCookie = lucia.createSessionCookie(session.id);
  cookies().set(
    sessionCookie.name,
    sessionCookie.value,
    sessionCookie.attributes,
  );
};

export async function login(user: {
  id: number;
  password: string;
}): Promise<ActionResult> {
  'use server';
  const matricule = user.id;
  const password = user.password;
  if (!validatePassword(password)) {
    return { error: 'Invalid password' };
  }

  // Throttle login attempts per client IP (10 / 5 min) to slow credential
  // stuffing / brute force against the matricule+password pair.
  const ip = clientIp(headers());
  const limit = rateLimit(`login:${ip}`, { limit: 10, windowMs: 5 * 60_000 });
  if (!limit.success) {
    logger.warn({ ip }, 'login rate limited');
    return { error: 'Too many login attempts — please wait a few minutes.' };
  }

  const existingUser = await prisma.user.findUnique({
    where: { id: matricule },
  });
  if (!existingUser) {
    return { error: 'Incorrect matricule or password' };
  }

  const validPassword = await argon2.verify(
    existingUser.password,
    password,
    PASSWORD_CONFIG,
  );
  if (!validPassword) {
    return { error: 'Incorrect matricule or password' };
  }
  await createSessionAndSetCookie(existingUser.id);
  return {};
}

export const validateRequest = cache(
  async (): Promise<{ user: User | null; session: Session | null }> => {
    'use server';
    const sessionId = cookies().get(lucia.sessionCookieName)?.value ?? null;
    if (!sessionId) {
      return { user: null, session: null };
    }

    const result = await lucia.validateSession(sessionId);
    try {
      if (result.session && result.session.fresh) {
        const sessionCookie = lucia.createSessionCookie(result.session.id);
        cookies().set(
          sessionCookie.name,
          sessionCookie.value,
          sessionCookie.attributes,
        );
      }
      if (!result.session) {
        const sessionCookie = lucia.createBlankSessionCookie();
        cookies().set(
          sessionCookie.name,
          sessionCookie.value,
          sessionCookie.attributes,
        );
      }
    } catch (err) {
      logger.error({ err }, 'failed to refresh session cookie');
    }
    return result;
  },
);

export async function logout(): Promise<ActionResult> {
  'use server';
  const { session } = await validateRequest();
  if (!session) {
    return { error: 'Unauthorized' };
  }

  await lucia.invalidateSession(session.id);

  const sessionCookie = lucia.createBlankSessionCookie();
  cookies().set(
    sessionCookie.name,
    sessionCookie.value,
    sessionCookie.attributes,
  );
  redirect('/login');
}

interface ActionResult {
  error?: string;
}

export async function ActivateAccount(id: number): Promise<ActionResult> {
  try {
    await prisma.user.update({
      where: { id },
      data: { desactivated_at: null },
    });
  } catch (error) {
    return { error: `Error Activating Account: ${error}` };
  }
  return {};
}

export async function DesactivateAccount(id: number) {
  try {
    await prisma.user.update({
      where: { id },
      data: { desactivated_at: new Date() },
    });
  } catch (error) {
    return { error: `Error Activating Account: ${error}` };
  }
  return {};
}

export async function updatePassword(
  id: number,
  password: string,
): Promise<ActionResult> {
  try {
    const passwordHash = await argon2.hash(password, PASSWORD_CONFIG);
    await prisma.user.update({
      where: { id },
      data: { password: passwordHash },
    });
  } catch (error) {
    return { error: `Error Updating Password: ${error}` };
  }
  return {};
}
