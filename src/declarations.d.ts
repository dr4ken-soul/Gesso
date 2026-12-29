// Minimal ambient declarations for Node built-ins used by this project.
// No @types/node dependency is added: these declarations cover only what we
// import, and skipLibCheck keeps the rest tolerant.

declare const require: (id: string) => any;

declare module "node:child_process" {
  export function execFileSync(file: string, args?: string[], opts?: any): string;
  export function execFile(
    file: string,
    args?: string[],
    opts?: any,
    cb?: (err: NodeJS.ErrnoException | null, stdout: string, stderr: string) => void,
  ): { on(event: string, listener: (...args: any[]) => void): void };
  export function spawn(command: string, args?: string[], opts?: any): {
    on(event: string, listener: (...args: any[]) => void): void;
    stdout: { on(event: string, listener: (d: any) => void): void };
    stderr: { on(event: string, listener: (d: any) => void): void };
    kill(signal?: string): void;
  };
}

declare module "node:fs" {
  export function statSync(path: string): { mode: number; blocks: number; blksize: number };
  export function readFileSync(path: string, encoding: "utf8"): string;
  export function readFileSync(path: string): Uint8Array;
  export function existsSync(path: string): boolean;
  export function readdirSync(path: string): string[];
  export function statfsSync(path: string): { bsize: number; bavail: number; blocks: number; bfree: number };
  export function openSync(path: string, flags: string): number;
  export function closeSync(fd: number): void;
  export function writeFileSync(path: string, data: string | Buffer, encoding?: string): void;
  export function mkdirSync(path: string, opts?: { recursive?: boolean }): void;
  export function rmSync(path: string, opts?: { recursive?: boolean; force?: boolean }): void;
}

declare module "node:fs/promises" {
  export function rm(path: string, opts?: { recursive?: boolean; force?: boolean }): Promise<void>;
}

declare module "node:os" {
  export function platform(): string;
  export function arch(): string;
  export function release(): string;
  export function totalmem(): number;
  export function cpus(): { model: string; speed: number }[];
}

declare module "node:path" {
  export function dirname(p: string): string;
  export function join(...p: string[]): string;
  export function resolve(...p: string[]): string;
  export const sep: string;
}

declare module "node:crypto" {
  export function createHash(algo: string): { update(d: string | Buffer): { digest(enc: string): string } };
}

declare module "node:events" {
  export class EventEmitter {
    on(event: string | symbol, listener: (...args: any[]) => void): this;
    emit(event: string | symbol, ...args: any[]): boolean;
  }
}

declare namespace NodeJS {
  interface ErrnoException extends Error {
    code?: string;
    errno?: number;
    syscall?: string;
    path?: string;
  }
  type Platform = string;
  interface ProcessEnv extends Record<string, string | undefined> {}
}

declare const process: {
  readonly env: NodeJS.ProcessEnv;
  readonly platform: string;
  readonly arch: string;
  getuid?(): number;
  cwd(): string;
  exit(code?: number): never;
  argv: string[];
  stdout: { write(s: string): boolean; isTTY?: boolean; columns?: number };
  stderr: { write(s: string): boolean };
  on(event: string, listener: (...args: any[]) => void): void;
  once(event: string, listener: (...args: any[]) => void): void;
};
