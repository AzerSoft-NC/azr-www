import { execFileSync } from 'node:child_process';
import { chmodSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const containerName = `azr-www-nginx-redirect-${process.pid}`;
const hostPort = 18080;
const siteRoot = mkdtempSync(resolve(tmpdir(), 'azr-www-nginx-'));
const nginxConf = resolve(__dirname, '../../nginx.conf');

function docker(args: string[]): string {
  return execFileSync('docker', args, { encoding: 'utf8' });
}

async function waitForNginx(): Promise<void> {
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${hostPort}/healthz`);
      if (response.ok) return;
    } catch {
      // nginx is still starting
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 200));
  }
  throw new Error('nginx did not become ready');
}

describe('nginx directory redirects', () => {
  beforeAll(async () => {
    mkdirSync(resolve(siteRoot, 'offers'));
    writeFileSync(resolve(siteRoot, 'index.html'), 'home');
    writeFileSync(resolve(siteRoot, 'offers/index.html'), 'offers');
    chmodSync(siteRoot, 0o755);
    chmodSync(resolve(siteRoot, 'offers'), 0o755);

    docker([
      'run',
      '-d',
      '--rm',
      '--name',
      containerName,
      '-p',
      `${hostPort}:8080`,
      '-v',
      `${nginxConf}:/etc/nginx/conf.d/default.conf:ro`,
      '-v',
      `${siteRoot}:/usr/share/nginx/html:ro`,
      'nginx:alpine',
    ]);
    await waitForNginx();
  }, 20000);

  afterAll(() => {
    try {
      docker(['rm', '-f', containerName]);
    } catch {
      // container already stopped
    }
    rmSync(siteRoot, { recursive: true, force: true });
  });

  it('redirects a page without trailing slash without exposing the internal port', async () => {
    const response = await fetch(`http://127.0.0.1:${hostPort}/offers`, {
      redirect: 'manual',
      headers: { Host: 'azersoft.nc' },
    });

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('/offers/');
  });

  it('serves the page when the trailing slash is present', async () => {
    const response = await fetch(`http://127.0.0.1:${hostPort}/offers/`, {
      redirect: 'manual',
      headers: { Host: 'azersoft.nc' },
    });

    expect(response.status).toBe(200);
    expect(await response.text()).toBe('offers');
  });
});
