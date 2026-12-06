import { existsSync, readFileSync } from 'node:fs';
import { loadEnv, type Plugin } from 'vite';

export const LOCAL_HTTPS_PLUGIN = 'cdb-local-https';
export const DEFAULT_API_TARGET = 'https://localhost:7080';

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];
const EXPORT_COMMAND =
  'mkdir -p .certs && dotnet dev-certs https --export-path .certs/localhost.pem --format Pem --no-password';
const MISSING_CERTIFICATE_WARNING = `No local certificate in .certs/, so the dev server uses http. For https, run from the repository root: ${EXPORT_COMMAND}`;
const CERTIFICATE_DIR = new URL('../../../.certs/', import.meta.url);

/** The forward target: the default, or CDB_API_TARGET checked. Returns the URL's origin. */
export function apiTarget(value: string | undefined): string {
  if (!value) {
    return DEFAULT_API_TARGET;
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`CDB_API_TARGET=${value} is not a URL.`);
  }

  if (url.protocol !== 'https:') {
    throw new Error(
      `CDB_API_TARGET=${value} must use https: the backend redirects http to https, and the redirect leaves the forward.`,
    );
  }
  if (!LOCAL_HOSTS.includes(url.hostname)) {
    throw new Error(
      `CDB_API_TARGET=${value} must name localhost, 127.0.0.1 or [::1]: a remote backend is not supported yet.`,
    );
  }

  return url.origin;
}

/** Reads localhost.pem and localhost.key from dir, or returns undefined when either is missing. */
export function readCertificate(
  dir: URL,
): { cert: Buffer; key: Buffer } | undefined {
  const certFile = new URL('localhost.pem', dir);
  const keyFile = new URL('localhost.key', dir);
  if (!existsSync(certFile) || !existsSync(keyFile)) {
    return undefined;
  }

  return { cert: readFileSync(certFile), key: readFileSync(keyFile) };
}

/** The Vite plugin: https with the .NET development certificate, or http when it is missing, and /api forwarded. */
export function localHttps(certificateDir = CERTIFICATE_DIR): Plugin {
  let certificate: ReturnType<typeof readCertificate>;
  return {
    name: LOCAL_HTTPS_PLUGIN,
    /** Only for `npm run dev`: never for the build, never inside Vitest. Storybook removes it by name. */
    apply: (_config, env) => env.command === 'serve' && !process.env.VITEST,
    config: (_config, env) => {
      const { CDB_API_TARGET } = loadEnv(env.mode, process.cwd(), 'CDB_');
      certificate = readCertificate(certificateDir);
      return {
        server: {
          https: certificate,
          proxy: {
            /** secure: false, because the backend's certificate is a development one. */
            '/api': { target: apiTarget(CDB_API_TARGET), secure: false },
          },
        },
      };
    },
    configResolved: (config) => {
      if (!certificate) {
        config.logger.warn(MISSING_CERTIFICATE_WARNING);
      }
    },
  };
}
