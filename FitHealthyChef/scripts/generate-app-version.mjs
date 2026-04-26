import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const repoRoot = process.cwd();
const packageJsonPath = path.join(repoRoot, 'package.json');
const outputDir = path.join(repoRoot, 'src', 'app', 'core', 'config');
const outputPath = path.join(outputDir, 'app-release.generated.ts');

const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));
const version = packageJson.version ?? '0.0.0';
const match = /^(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta)\.(\d+))?$/.exec(String(version));

if (!match) {
  throw new Error(`Unsupported version "${version}". Expected semver like 1.2.3 or 1.2.3-alpha.1.`);
}

const channelKey = match[4] ?? 'release';
const channelLabel = channelKey === 'alpha'
  ? 'Alpha'
  : channelKey === 'beta'
    ? 'Beta'
    : 'Release';

const fileContent = `export type AppReleaseChannel = 'alpha' | 'beta' | 'release';

export const APP_RELEASE: {
  version: string;
  displayVersion: string;
  channelKey: AppReleaseChannel;
  channelLabel: string;
} = {
  version: '${version}',
  displayVersion: 'v${version}',
  channelKey: '${channelKey}',
  channelLabel: '${channelLabel}'
};
`;

mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, fileContent, 'utf8');

console.log(`Generated ${path.relative(repoRoot, outputPath)} for ${channelLabel} ${version}`);
