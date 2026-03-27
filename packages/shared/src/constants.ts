/**
 * ============================================================================
 * constants.ts — Shared Constants
 * ============================================================================
 *
 * Purpose: All magic numbers, plan limits, and configuration values
 * shared between frontend and backend. By centralizing these here,
 * we ensure both sides agree on limits and pricing.
 *
 * ============================================================================
 */

// =============================================================================
// CREDIT COSTS — How many credits each AI operation costs
// =============================================================================

export const CREDIT_COSTS = {
  /** Generate a complete application from a prompt */
  APP_GENERATION: 3,

  /** Modify existing code based on instructions */
  CODE_MODIFICATION: 3,

  /** Fix bugs in existing code */
  BUG_FIX: 2,

  /** Explain code (non-streaming, cheaper) */
  CODE_EXPLANATION: 1,
} as const;

// =============================================================================
// PLAN LIMITS — What each plan allows
// =============================================================================

export const PLAN_LIMITS = {
  free: {
    /** Credits given when a new free user signs up */
    signupCredits: 50,

    /** Credits added daily for free users */
    dailyRefillAmount: 10,

    /** Maximum number of projects a free user can create */
    maxProjects: 5,

    /** Maximum number of versions per project on free plan */
    maxVersionsPerProject: 3,

    /** Whether free users can export/download projects */
    canExport: false,
  },
  pro: {
    /** Credits granted per month for pro users */
    monthlyCredits: 500,

    /** No project limit for pro users */
    maxProjects: Infinity,

    /** No version limit for pro users */
    maxVersionsPerProject: Infinity,

    /** Pro users can export/download */
    canExport: true,
  },
} as const;

// =============================================================================
// FRAMEWORKS — Available project frameworks and their display info
// =============================================================================

export const FRAMEWORKS = [
  {
    id: 'react' as const,
    name: 'React',
    description: 'Build interactive UIs with React 19',
    icon: '⚛️',
    color: '#61DAFB',
  },
  {
    id: 'nextjs' as const,
    name: 'Next.js',
    description: 'Full-stack React framework with App Router',
    icon: '▲',
    color: '#FFFFFF',
  },
  {
    id: 'vue' as const,
    name: 'Vue',
    description: 'Progressive JavaScript framework',
    icon: '💚',
    color: '#4FC08D',
  },
  {
    id: 'svelte' as const,
    name: 'Svelte',
    description: 'Compile-time reactive framework',
    icon: '🔥',
    color: '#FF3E00',
  },
  {
    id: 'vanilla' as const,
    name: 'Vanilla JS',
    description: 'Plain HTML, CSS, and JavaScript',
    icon: '📄',
    color: '#F7DF1E',
  },
] as const;

// =============================================================================
// PAGINATION DEFAULTS
// =============================================================================

export const PAGINATION = {
  /** Default number of items per page */
  DEFAULT_LIMIT: 12,

  /** Maximum allowed items per page */
  MAX_LIMIT: 50,

  /** Default page number */
  DEFAULT_PAGE: 1,
} as const;

// =============================================================================
// RATE LIMITS — Requests per minute per user
// =============================================================================

export const RATE_LIMITS = {
  /** AI generation endpoints (expensive operations) */
  AI_GENERATION: 10,

  /** General API endpoints */
  GENERAL_API: 100,

  /** Export endpoint */
  EXPORT: 5,
} as const;
