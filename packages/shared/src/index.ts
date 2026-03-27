/**
 * ============================================================================
 * @shared/lib — Shared Package Entry Point
 * ============================================================================
 *
 * Purpose: Single export point for all shared types, constants, and utilities
 * used by BOTH the frontend (apps/web) and the backend (apps/api).
 *
 * This ensures type safety across the entire stack — if a type changes here,
 * both frontend and backend get compile-time errors if they don't adapt.
 *
 * ============================================================================
 */

export * from './types';
export * from './constants';
export * from './ai-model';
export * from './validation';
