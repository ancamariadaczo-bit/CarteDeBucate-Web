// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { apiTarget, readCertificate } from './local-https';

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

describe('readCertificate', () => {
  let dir: string;

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('names the export command when the files are missing', () => {
    dir = mkdtempSync(join(tmpdir(), 'cdb-certs-'));
    expect(() => readCertificate(pathToFileURL(`${dir}/`))).toThrow(
      'mkdir -p .certs && dotnet dev-certs https --export-path .certs/localhost.pem --format Pem --no-password',
    );
  });

  it('returns the contents of both files', () => {
    dir = mkdtempSync(join(tmpdir(), 'cdb-certs-'));
    writeFileSync(join(dir, 'localhost.pem'), 'certificate');
    writeFileSync(join(dir, 'localhost.key'), 'key');

    const { cert, key } = readCertificate(pathToFileURL(`${dir}/`));

    expect(cert.toString()).toBe('certificate');
    expect(key.toString()).toBe('key');
  });
});
