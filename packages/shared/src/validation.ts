/**
 * ============================================================================
 * validation.ts — Shared Zod Validation Schemas
 * ============================================================================
 *
 * Purpose: Zod schemas for validating API request/response data.
 * Used by the backend to validate incoming requests and by the frontend
 * to validate data before sending.
 *
 * Why Zod?
 * - Runtime type validation (TypeScript types are compile-time only)
 * - Excellent error messages for debugging
 * - Integrates seamlessly with Hono and React Hook Form
 *
 * ============================================================================
 */

import { z } from 'zod';

// =============================================================================
// PROJECT SCHEMAS
// =============================================================================

/**
 * Schema for creating a new project.
 * Validates the request body of POST /api/v1/projects.
 */
export const createProjectSchema = z.object({
  /** Project name: 1-100 characters */
  name: z
    .string()
    .min(1, 'Project name is required')
    .max(100, 'Project name must be 100 characters or less'),

  /** Project description: 0-500 characters */
  description: z
    .string()
    .max(500, 'Description must be 500 characters or less')
    .default(''),

  /** Framework selection */
  framework: z.enum(['react', 'nextjs', 'vue', 'svelte', 'vanilla'], {
    errorMap: () => ({ message: 'Please select a valid framework' }),
  }),
});

/**
 * Schema for updating an existing project.
 * All fields are optional — only provided fields get updated.
 */
export const updateProjectSchema = z.object({
  name: z
    .string()
    .min(1, 'Project name is required')
    .max(100, 'Project name must be 100 characters or less')
    .optional(),
  description: z
    .string()
    .max(500, 'Description must be 500 characters or less')
    .optional(),
  framework: z
    .enum(['react', 'nextjs', 'vue', 'svelte', 'vanilla'])
    .optional(),
});

// =============================================================================
// AI GENERATION SCHEMAS
// =============================================================================

/**
 * Schema for generating a new app from a prompt.
 * Validates the request body of POST /api/v1/ai/generate.
 */
export const generateAppSchema = z.object({
  /** The project to generate code for */
  projectId: z.string().min(1, 'Project ID is required'),

  /** The user's natural language description of what to build */
  prompt: z
    .string()
    .min(10, 'Please provide a more detailed description (at least 10 characters)')
    .max(5000, 'Prompt must be 5000 characters or less'),
});

/**
 * Schema for modifying existing code.
 * Validates the request body of POST /api/v1/ai/modify.
 */
export const modifyCodeSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  prompt: z
    .string()
    .min(5, 'Please describe what you want to change')
    .max(5000, 'Prompt must be 5000 characters or less'),
  /** Optional: the specific file to modify */
  filePath: z.string().optional(),
  /** Optional: additional context (e.g., selected code) */
  context: z.string().optional(),
});

/**
 * Schema for fixing bugs in code.
 * Validates the request body of POST /api/v1/ai/fix.
 */
export const fixCodeSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  errorMessage: z
    .string()
    .min(1, 'Error message is required')
    .max(5000, 'Error message must be 5000 characters or less'),
  filePath: z.string().optional(),
});

/**
 * Schema for explaining code.
 * Validates the request body of POST /api/v1/ai/explain.
 */
export const explainCodeSchema = z.object({
  code: z
    .string()
    .min(1, 'Please provide code to explain')
    .max(10000, 'Code must be 10000 characters or less'),
});

// =============================================================================
// PAGINATION SCHEMA
// =============================================================================

/**
 * Schema for pagination query parameters.
 * Used by list endpoints (GET /api/v1/projects, etc.).
 */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  sort: z.enum(['createdAt', 'updatedAt', 'name']).default('updatedAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().optional(),
});

// =============================================================================
// FILE SCHEMAS
// =============================================================================

/**
 * Schema for updating project files.
 * Validates the request body of PUT /api/v1/projects/:projectId/files.
 */
export const updateFilesSchema = z.object({
  files: z.array(
    z.object({
      path: z.string().min(1),
      type: z.enum(['file', 'directory']),
      content: z.string().optional(),
      language: z.string().optional(),
    })
  ),
});

// =============================================================================
// INFERRED TYPES — Derive TypeScript types from Zod schemas
// =============================================================================

/**
 * These types are automatically derived from the Zod schemas above.
 * This means validation and types are always in sync — change the schema,
 * and the type changes too.
 */
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type GenerateAppInput = z.infer<typeof generateAppSchema>;
export type ModifyCodeInput = z.infer<typeof modifyCodeSchema>;
export type FixCodeInput = z.infer<typeof fixCodeSchema>;
export type ExplainCodeInput = z.infer<typeof explainCodeSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export type UpdateFilesInput = z.infer<typeof updateFilesSchema>;
