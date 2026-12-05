// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import {
  apiTarget,
  MISSING_CERTIFICATE_WARNING,
  readCertificate,
} from './local-https';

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

describe('the warning without a certificate', () => {
  it('names the export command', () => {
    expect(MISSING_CERTIFICATE_WARNING).toContain(
      'mkdir -p .certs && dotnet dev-certs https --export-path .certs/localhost.pem --format Pem --no-password',
    );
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
