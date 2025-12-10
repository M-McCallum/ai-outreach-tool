import { describe, it, expect, vi, beforeEach } from 'vitest';

// Test the middleware configuration
describe('Clerk Middleware Configuration', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should protect dashboard routes', async () => {
    // The middleware config should include dashboard routes as protected
    const { config } = await import('@/middleware');

    // Matcher should include dashboard routes
    expect(config.matcher).toBeDefined();
    expect(config.matcher).toContain('/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',);
  });

  it('should allow public routes for sign-in and sign-up', async () => {
    const { isPublicRoute } = await import('@/middleware');

    // Sign-in and sign-up pages should be public
    expect(isPublicRoute('/sign-in')).toBe(true);
    expect(isPublicRoute('/sign-up')).toBe(true);
    expect(isPublicRoute('/sign-in/factor-one')).toBe(true);
    expect(isPublicRoute('/sign-up/continue')).toBe(true);
  });

  it('should protect dashboard pages', async () => {
    const { isPublicRoute } = await import('@/middleware');

    // Dashboard routes should be protected
    expect(isPublicRoute('/campaigns')).toBe(false);
    expect(isPublicRoute('/prospects')).toBe(false);
    expect(isPublicRoute('/templates')).toBe(false);
    expect(isPublicRoute('/inbox')).toBe(false);
    expect(isPublicRoute('/settings')).toBe(false);
  });

  it('should allow api webhooks', async () => {
    const { isPublicRoute } = await import('@/middleware');

    // Webhook routes should be public
    expect(isPublicRoute('/api/webhooks/resend')).toBe(true);
    expect(isPublicRoute('/api/webhooks/clerk')).toBe(true);
  });
});
