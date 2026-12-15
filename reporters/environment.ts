import { execFileSync, execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile, statfs, writeFile } from 'node:fs/promises';
import { availableParallelism, hostname, release, type as osType } from 'node:os';
import { dirname, join } from 'node:path';
import { chromium, firefox, webkit } from '@playwright/test';
import type { FullConfig, Reporter, Suite } from '@playwright/test/reporter';
import { lambdaTestUrl, sauceDemoUrl } from '../tests/site-urls';

const browserTypes = { chromium, firefox, webkit };
const browserManifest: { browsers: { name: string; browserVersion?: string }[] } =
  require(join(dirname(require.resolve('playwright-core/package.json')), 'browsers.json'));

function npmVersion(): string {
  const version = process.env.npm_config_user_agent?.match(/\bnpm\/([^\s]+)/)?.[1];
  if (version)
    return version;

  try {
    return execSync('npm --version', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 }).trim();
  } catch {
    return 'Unavailable';
  }
}

function gitValue(cwd: string, ...args: string[]): string {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 }).trim();
  } catch {
    return 'Unavailable';
  }
}

async function operatingSystem(): Promise<string> {
  if (process.platform === 'linux') {
    const osRelease = await readFile('/etc/os-release', 'utf8').catch(() => '');
    const prettyName = osRelease.match(/^PRETTY_NAME="?([^"\r\n]+)"?$/m)?.[1];
    if (prettyName)
      return prettyName;
  }
  return `${osType()} ${release()}`;
}

async function dockerDetails(): Promise<Record<string, string>> {
  const env = process.env;
  if (!env.TEST_DOCKER_IMAGE && !existsSync('/.dockerenv'))
    return { Docker: 'No' };

  const shm = await statfs('/dev/shm').catch(() => undefined);
  const memory = process.constrainedMemory();
  return {
    Docker: 'Yes',
    'Docker Base Image': env.TEST_DOCKER_IMAGE || 'Unavailable',
    'Docker Engine Version': env.TEST_DOCKER_ENGINE || 'Unavailable',
    'Docker Compose Version': env.TEST_DOCKER_COMPOSE || 'Unavailable',
    'Container Hostname': hostname(),
    'Container UID/GID': `${process.getuid?.()}/${process.getgid?.()}`,
    'Memory Limit': memory > 0 && Number.isSafeInteger(memory) ? `${Math.round(memory / 1024 ** 2)} MiB` : 'Unlimited or unavailable',
    'Shared Memory (/dev/shm)': shm ? `${Math.round(shm.blocks * shm.bsize / 1024 ** 2)} MiB` : 'Unavailable',
  };
}

function berlinDate(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Berlin',
    timeZoneName: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const { year, month, day, hour, minute, second, timeZoneName } =
    Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${year}-${month}-${day} ${hour}:${minute}:${second} ${timeZoneName}`;
}

export default class EnvironmentReporter implements Reporter {
  private readonly startedAt = new Date();
  private config?: FullConfig;

  constructor(private readonly options: { reportFolder: string; reportFilename: string }) {}

  async preprocess({ config, suite }: { config: FullConfig; suite: Suite }): Promise<void> {
    this.config = config;

    const env = process.env;
    const githubActions = env.GITHUB_ACTIONS === 'true';
    const reportMachineInfo = env.REPORT_MACHINE_INFO === undefined
      ? githubActions || env.CI === 'true' || env.CI === '1'
      : env.REPORT_MACHINE_INFO === 'true';
    if (!reportMachineInfo) return;

    const runUrl = githubActions && env.GITHUB_SERVER_URL && env.GITHUB_REPOSITORY && env.GITHUB_RUN_ID
      ? `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}`
      : 'N/A';
    const environment: Record<string, string> = {
      Environment: env.TEST_ENV || 'Unspecified',
      'Base URL': `${sauceDemoUrl}, ${lambdaTestUrl}`,
      'Execution Platform': githubActions ? 'GitHub Actions' : env.CI ? 'CI' : 'Local',
      ...await dockerDetails(),
      'Operating System': await operatingSystem(),
      Architecture: process.arch,
      Kernel: release(),
      'Available CPUs': String(availableParallelism()),
      'Node.js Version': process.version,
      npm: npmVersion(),
      'Playwright Version': require('@playwright/test/package.json').version,
      TypeScript: require('typescript/package.json').version,
      Workers: String(config.workers),
      Branch: env.GITHUB_HEAD_REF || env.GITHUB_REF_NAME || env.TEST_GIT_BRANCH || gitValue(config.rootDir, 'rev-parse', '--abbrev-ref', 'HEAD'),
      'Commit SHA': env.GITHUB_SHA || env.TEST_GIT_SHA || gitValue(config.rootDir, 'rev-parse', 'HEAD'),
      Trigger: githubActions ? env.GITHUB_EVENT_NAME || 'Unavailable' : env.CI ? 'CI' : 'Local',
      'Run Number': env.GITHUB_RUN_NUMBER || 'N/A',
      'Run Attempt': env.GITHUB_RUN_ATTEMPT || 'N/A',
      'Execution Date': berlinDate(this.startedAt),
      'CI Run URL': runUrl,
    };

    const projects = suite.suites.map(projectSuite => projectSuite.project()!);
    const retryCounts = new Set(projects.map(project => project.retries));
    if (retryCounts.size === 1)
      environment.Retries = String(projects[0].retries);

    const projectDetails = await Promise.all(projects.map(async project => {
      if (project.name === 'api')
        return { [projects.length === 1 ? 'Base URL' : 'API URL']: project.use.baseURL ?? 'Unavailable' };

      const { browserName = 'chromium', channel, launchOptions, headless } = project.use;
      const bundledVersion = (!channel || channel === 'chromium') && !launchOptions?.executablePath
        ? browserManifest.browsers.find(browser => browser.name === browserName)?.browserVersion
        : undefined;
      let browserVersion = bundledVersion ? `${bundledVersion} (bundled; launch unavailable)` : 'Unavailable';

      try {
        const browser = await browserTypes[browserName].launch({
          ...launchOptions,
          channel,
          headless: true,
          timeout: 10_000,
        });
        try {
          browserVersion = browser.version();
        } finally {
          await browser.close();
        }
      } catch {
        // Version reporting should not prevent the selected tests from running.
      }

      const suffix = suite.suites.length > 1 ? ` (${project.name})` : '';
      const details: Record<string, string> = {
        [`Browser${suffix}`]: channel ?? browserName,
        [`Browser Version${suffix}`]: browserVersion,
        [`Headless${suffix}`]: String(headless ?? launchOptions?.headless ?? true),
      };
      if (retryCounts.size > 1)
        details[`Retries${suffix}`] = String(project.retries);
      return details;
    }));
    for (const details of projectDetails) {
      Object.assign(environment, details);
    }

    Object.assign(config.metadata, environment);
    console.log('\nTest environment');
    for (const [label, value] of Object.entries(environment))
      console.log(`  ${label}: ${value}`);
  }

  async onExit(): Promise<void> {
    if (!this.config)
      return;

    if (!this.config.reporter.some(([name]) => name === 'html'))
      return;

    const reportFolder = process.env.PLAYWRIGHT_HTML_OUTPUT_DIR || process.env.PLAYWRIGHT_HTML_REPORT ||
      join(dirname(this.config.configFile ?? '.'), this.options.reportFolder);
    const indexFile = join(reportFolder, 'index.html');
    const html = await readFile(indexFile, 'utf8').catch((error: NodeJS.ErrnoException) => {
      if (error.code !== 'ENOENT')
        throw error;
    });
    if (!html)
      return;

    // Playwright's HTML viewer gates custom metadata behind this URL flag.
    const enableMetadata = `<script>
      function showCustomMetadata() {
        const params = new URLSearchParams(location.hash.slice(1));
        if (!params.has('show-metadata-other')) {
          params.set('show-metadata-other', '');
          history.replaceState(history.state, '', '#' + params.toString());
        }
      }
      showCustomMetadata();
      addEventListener('hashchange', showCustomMetadata);
    </script>`;
    const { reportFilename } = this.options;
    await writeFile(join(reportFolder, reportFilename), html.replace('<head>', '<head>' + enableMetadata));

    // Keep the entry point Playwright expects and forward report links intact.
    await writeFile(indexFile, `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Playwright report</title>
  <script>location.replace(${JSON.stringify(reportFilename)} + location.search + location.hash);</script>
</head>
<body><a href="${reportFilename}">Open Playwright report</a></body>
</html>
`);
  }
}
