// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { ResolvedConfig, UserConfig } from 'vite';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiTarget, localHttps, readCertificate } from './local-https.ts';

describe('apiTarget', () => {
  it("gives the backend's https profile when the setting is missing or empty", () => {
    expect(apiTarget(undefined)).toBe('https://localhost:7080');
    expect(apiTarget('')).toBe('https://localhost:7080');
  });

  it('keeps only the origin of a local https URL', () => {
    expect(apiTarget('https://localhost:7443/some/path')).toBe(
      'https://localhost:7443',
    );
  });

  it.each(['http://localhost:5080', 'https://example.com', 'not a url'])(
    'refuses %s, naming the setting',
    (value) => {
      expect(() => apiTarget(value)).toThrow('CDB_API_TARGET');
    },
  );
});

describe('localHttps', () => {
  let dir: string;

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  /** Runs the plugin's two hooks as Vite does for `npm run dev`. */
  async function startDevServer(): Promise<{
    config: UserConfig;
    warn: ReturnType<typeof vi.fn>;
  }> {
    const plugin = localHttps(pathToFileURL(`${dir}/`));
    if (
      typeof plugin.config !== 'function' ||
      typeof plugin.configResolved !== 'function'
    ) {
      throw new Error('localHttps has no config or configResolved hook.');
    }
    const config = await plugin.config.call(
      {} as never,
      {},
      { command: 'serve', mode: 'development' },
    );
    const warn = vi.fn();
    await plugin.configResolved.call(
      {} as never,
      { logger: { warn } } as unknown as ResolvedConfig,
    );
    return { config: config ?? {}, warn };
  }

  it('serves http and warns with the export command when there is no certificate', async () => {
    dir = mkdtempSync(join(tmpdir(), 'cdb-certs-'));

    const { config, warn } = await startDevServer();

    expect(config.server?.https).toBeUndefined();
    expect(config.server?.proxy).toEqual({
      '/api': { target: 'https://localhost:7080', secure: false },
    });
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(
        'mkdir -p .certs && dotnet dev-certs https --export-path .certs/localhost.pem --format Pem --no-password',
      ),
    );
  });

  it('serves https without a warning when the certificate is there', async () => {
    dir = mkdtempSync(join(tmpdir(), 'cdb-certs-'));
    writeFileSync(join(dir, 'localhost.pem'), 'certificate');
    writeFileSync(join(dir, 'localhost.key'), 'key');

    const { config, warn } = await startDevServer();

    expect(config.server?.https).toEqual({
      cert: Buffer.from('certificate'),
      key: Buffer.from('key'),
    });
    expect(warn).not.toHaveBeenCalled();
  });
});

describe('readCertificate', () => {
  let dir: string;

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('gives nothing when the files are missing, so the dev server uses http', () => {
    dir = mkdtempSync(join(tmpdir(), 'cdb-certs-'));
    expect(readCertificate(pathToFileURL(`${dir}/`))).toBeUndefined();
  });

  it('gives nothing when only the certificate is there', () => {
    dir = mkdtempSync(join(tmpdir(), 'cdb-certs-'));
    writeFileSync(join(dir, 'localhost.pem'), 'certificate');
    expect(readCertificate(pathToFileURL(`${dir}/`))).toBeUndefined();
  });

  it('returns the contents of both files', () => {
    dir = mkdtempSync(join(tmpdir(), 'cdb-certs-'));
    writeFileSync(join(dir, 'localhost.pem'), 'certificate');
    writeFileSync(join(dir, 'localhost.key'), 'key');

    const certificate = readCertificate(pathToFileURL(`${dir}/`));

    expect(certificate?.cert.toString()).toBe('certificate');
    expect(certificate?.key.toString()).toBe('key');
  });
});
