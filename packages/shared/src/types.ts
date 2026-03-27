/**
 * ============================================================================
 * types.ts — Shared Type Definitions
 * ============================================================================
 *
 * Purpose: TypeScript interfaces and types shared between frontend and backend.
 * These define the shape of ALL data flowing through the application.
 *
 * Key Principle: If a type is used by both apps/web and apps/api, it lives HERE.
 * If it's only used by one side, it lives in that app's local types/ folder.
 *
 * ============================================================================
 */

// =============================================================================
// USER TYPES
// =============================================================================

/**
 * Represents a user record stored in Cloudflare KV.
 * Created when Clerk fires the 'user.created' webhook event.
 * KV Key: user:{clerkUserId}
 */
export interface UserRecord {
  /** Clerk's unique user identifier (e.g., "user_2xJ3kL...") */
  id: string;

  /** User's primary email address from Clerk */
  email: string;

  /** User's display name (first + last from Clerk) */
  name: string;

  /** URL to user's profile picture, null if not set */
  avatarUrl: string | null;

  /** Current subscription plan */
  plan: 'free' | 'pro';

  /** ISO 8601 timestamp of when the user was created */
  createdAt: string;

  /** ISO 8601 timestamp of last profile update */
  updatedAt: string;
}

// =============================================================================
// CREDIT TYPES
// =============================================================================

/**
 * Tracks a user's credit balance and usage history.
 * Credits are the currency for AI operations.
 * KV Key: user:{clerkUserId}:credits
 */
export interface CreditRecord {
  /** The user this credit record belongs to */
  userId: string;

  /** Current available credit balance */
  balance: number;

  /** Total credits consumed over the lifetime of the account */
  totalUsed: number;

  /** Total credits ever added (signup bonus + purchases + refills) */
  totalPurchased: number;

  /** When the daily free refill was last applied, null if never */
  lastRefillAt: string | null;

  /** ISO 8601 timestamp of last balance change */
  updatedAt: string;
}

// =============================================================================
// PROJECT TYPES
// =============================================================================

/** The frameworks users can choose when creating a project */
export type ProjectFramework = 'react' | 'nextjs' | 'vue' | 'svelte' | 'vanilla';

/** The lifecycle status of a project */
export type ProjectStatus = 'draft' | 'generating' | 'ready' | 'error';

/**
 * Represents a project record stored in Cloudflare KV.
 * A project is a single app the user is building with AI.
 * KV Key: project:{projectId}
 */
export interface ProjectRecord {
  /** Unique project identifier (nanoid) */
  id: string;

  /** Clerk user ID of the project owner */
  userId: string;

  /** Human-readable project name */
  name: string;

  /** Brief description of what the project does */
  description: string;

  /** The frontend framework used for this project */
  framework: ProjectFramework;

  /** Current lifecycle status */
  status: ProjectStatus;

  /** ID of the currently active version, null for new projects */
  currentVersionId: string | null;

  /** Total number of versions created */
  totalVersions: number;

  /** ISO 8601 creation timestamp */
  createdAt: string;

  /** ISO 8601 last update timestamp */
  updatedAt: string;

  /** R2 URL for a thumbnail preview image, null if not generated */
  thumbnail: string | null;
}

// =============================================================================
// FILE SYSTEM TYPES
// =============================================================================

/**
 * A node in the project's file tree — either a file or a directory.
 * Files have content; directories contain other nodes (represented by path hierarchy).
 */
export interface FileNode {
  /** Full path relative to project root, e.g., "src/App.tsx" */
  path: string;

  /** Whether this is a file (has content) or a directory (container) */
  type: 'file' | 'directory';

  /** The file's text content. Only present for type === 'file'. */
  content?: string;

  /** The programming language for syntax highlighting, e.g., "typescript" */
  language?: string;

  /** File size in bytes. Computed from content.length. */
  size?: number;
}

/**
 * The complete file tree for a project.
 * KV Key: project:{projectId}:files
 */
export interface FileTreeRecord {
  /** The project this file tree belongs to */
  projectId: string;

  /** Array of all files and directories in the project */
  files: FileNode[];

  /** ISO 8601 timestamp of last file change */
  updatedAt: string;
}

// =============================================================================
// VERSION TYPES
// =============================================================================

/**
 * Summary of a version for timeline display (lightweight, no file content).
 */
export interface VersionSummary {
  /** Unique version identifier (nanoid) */
  id: string;

  /** Sequential version number (1, 2, 3, ...) */
  number: number;

  /** Human-readable label, e.g., "Initial generation" or "Added dark mode" */
  label: string;

  /** The user prompt that created this version */
  prompt: string;

  /** ISO 8601 creation timestamp */
  createdAt: string;
}

/**
 * List of all version summaries for a project.
 * KV Key: project:{projectId}:versions
 */
export interface VersionListRecord {
  projectId: string;
  versions: VersionSummary[];
}

/**
 * Full version record including complete file snapshot.
 * KV Key: project:{projectId}:version:{versionId}
 */
export interface VersionRecord {
  /** Unique version identifier */
  id: string;

  /** The project this version belongs to */
  projectId: string;

  /** Sequential version number */
  number: number;

  /** Human-readable label */
  label: string;

  /** Complete snapshot of ALL files at this version */
  files: FileNode[];

  /** The user prompt that generated this version */
  prompt: string;

  /** The raw AI response text (for reference/debugging) */
  aiResponse: string;

  /** The version this was derived from, null for the first version */
  parentVersionId: string | null;

  /** ISO 8601 creation timestamp */
  createdAt: string;
}

// =============================================================================
// CHAT / AI TYPES
// =============================================================================

/**
 * A single message in the AI chat conversation.
 */
export interface ChatMessage {
  /** Unique message identifier (nanoid) */
  id: string;

  /** Who sent this message */
  role: 'user' | 'assistant' | 'system';

  /** The message text content */
  content: string;

  /** How many credits this message cost (only for assistant messages) */
  creditsUsed?: number;

  /** ISO 8601 timestamp */
  timestamp: string;

  /** Additional metadata about what happened during this message */
  metadata?: {
    /** Approximate token count for this message */
    tokensUsed?: number;
    /** Which files were created or modified by this AI response */
    filesModified?: string[];
    /** If a new version was created, its ID */
    versionCreated?: string;
  };
}

/**
 * Complete chat history for a project.
 * KV Key: project:{projectId}:chat
 */
export interface ChatHistoryRecord {
  projectId: string;
  messages: ChatMessage[];
}

// =============================================================================
// BILLING TYPES
// =============================================================================

/**
 * Complete billing record for a user.
 * KV Key: billing:{clerkUserId}
 */
export interface BillingRecord {
  userId: string;
  plan: 'free' | 'pro';
  credits: CreditRecord;
  planStartedAt: string;
  planExpiresAt: string | null;
}

/** The types of credit transactions */
export type TransactionType = 'usage' | 'purchase' | 'refill' | 'bonus';

/**
 * A single credit transaction (deduction or addition).
 * KV Key: billing:{clerkUserId}:transactions (stored as array)
 */
export interface TransactionRecord {
  /** Unique transaction identifier */
  id: string;

  /** The user this transaction belongs to */
  userId: string;

  /** What kind of transaction this is */
  type: TransactionType;

  /** Credit amount: positive for additions, negative for deductions */
  amount: number;

  /** Credit balance AFTER this transaction */
  balance: number;

  /** Human-readable description, e.g., "App generation — Todo App" */
  description: string;

  /** Optional extra data about the transaction */
  metadata?: Record<string, unknown>;

  /** ISO 8601 timestamp */
  createdAt: string;
}

// =============================================================================
// API RESPONSE TYPES
// =============================================================================

/**
 * Standard API response wrapper used by ALL backend endpoints.
 * This ensures the frontend always knows what shape to expect.
 *
 * Success: { success: true, data: T }
 * Error:   { success: false, error: { code, message } }
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    /** Machine-readable error code, e.g., "INSUFFICIENT_CREDITS" */
    code: string;
    /** Human-readable error message */
    message: string;
    /** Optional extra details for debugging */
    details?: unknown;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}

// =============================================================================
// SSE EVENT TYPES (for AI streaming)
// =============================================================================

/**
 * The types of Server-Sent Events our backend emits during AI generation.
 * The frontend's use-ai-stream hook parses these events.
 */
export type SSEEventType = 'token' | 'file' | 'status' | 'done' | 'error';

/** A content token streamed from the AI */
export interface SSETokenEvent {
  content: string;
  type: 'code' | 'text';
}

/** Notification that a file is being created/modified */
export interface SSEFileEvent {
  path: string;
  action: 'create' | 'modify' | 'delete';
}

/** Status update during generation */
export interface SSEStatusEvent {
  status: 'generating' | 'parsing' | 'saving' | 'complete';
  message: string;
}

/** Generation completed successfully */
export interface SSEDoneEvent {
  versionId: string;
  creditsUsed: number;
  filesCreated: number;
}

/** An error occurred during generation */
export interface SSEErrorEvent {
  code: string;
  message: string;
}
