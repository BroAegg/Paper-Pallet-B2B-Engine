/// <reference types="@cloudflare/workers-types" />

export interface CloudflareEnv {
  DB: D1Database;
  ASSETS?: Fetcher;
  APP_ENV?: string;
  SESSION_SECRET?: string;
}

declare global {
  interface CloudflareEnv {
    DB: D1Database;
    ASSETS?: Fetcher;
    APP_ENV?: string;
    SESSION_SECRET?: string;
  }
}
