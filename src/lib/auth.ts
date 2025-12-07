import { PrismaAdapter } from '@lucia-auth/adapter-prisma';
import type { User } from '@prisma/client';
import { Lucia, TimeSpan } from 'lucia';

import prisma from './prisma';

const adapter = new PrismaAdapter(prisma.session, prisma.user);

export const lucia = new Lucia(adapter, {
  sessionCookie: {
    // this sets cookies with super long expiration
    // since Next.js doesn't allow Lucia to extend cookie expiration when rendering pages
    expires: false,
    attributes: {
      // set to `true` when using HTTPS
      secure: process.env.NODE_ENV === 'production',
    },
  },
  sessionExpiresIn: new TimeSpan(2, 'w'),
  getUserAttributes: (attributes) => {
    return {
      isAdmin: attributes.isAdmin,
      nom: attributes.nom,
      prenom: attributes.prenom,
      email: attributes.email,
    };
  },
});

declare module 'lucia' {
  interface Register {
    Lucia: typeof lucia;
    DatabaseUserAttributes: User;
    UserId: number;
  }
}
