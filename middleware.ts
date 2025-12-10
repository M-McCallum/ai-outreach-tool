import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const publicRoutes = [
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/webhooks/resend',
  '/api/webhooks/clerk',
  '/api/inngest',
];

const isPublicRouteMatcher = createRouteMatcher(publicRoutes);

export function isPublicRoute(pathname: string): boolean {
  // Check exact matches first
  const exactPublicPaths = ['/', '/sign-in', '/sign-up', '/api/webhooks/resend', '/api/webhooks/clerk', '/api/inngest'];
  if (exactPublicPaths.includes(pathname)) return true;

  // Check pattern matches
  if (pathname.startsWith('/sign-in')) return true;
  if (pathname.startsWith('/sign-up')) return true;
  if (pathname.startsWith('/api/webhooks')) return true;
  if (pathname.startsWith('/api/inngest')) return true;

  return false;
}

export default clerkMiddleware(async (auth, request) => {
  if (!isPublicRouteMatcher(request)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
