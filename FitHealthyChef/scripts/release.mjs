import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const [, , rawBump, ...flags] = process.argv;
const allowedBumps = new Set(['alpha', 'beta', 'stable', 'patch', 'minor', 'major']);

if (!allowedBumps.has(rawBump)) {
  console.error('Usage: node ./scripts/release.mjs <alpha|beta|stable|patch|minor|major> [--push] [--dry-run] [--allow-dirty]');
  process.exit(1);
}

const options = {
  push: flags.includes('--push'),
  dryRun: flags.includes('--dry-run'),
  allowDirty: flags.includes('--allow-dirty')
};

const repoRoot = process.cwd();
const packageJsonPath = path.join(repoRoot, 'package.json');
const packageLockPath = path.join(repoRoot, 'package-lock.json');

const runGit = (args) => execFileSync('git', args, {
  cwd: repoRoot,
  encoding: 'utf8'
}).trim();

const parseVersion = (version) => {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta)\.(\d+))?$/.exec(version);

  if (!match) {
    throw new Error(`Unsupported version "${version}". Expected semver like 1.2.3 or 1.2.3-alpha.1.`);
  }

  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    channel: match[4] ?? null,
    prereleaseNumber: match[5] ? Number(match[5]) : null
  };
};

const formatVersion = ({ major, minor, patch, channel = null, prereleaseNumber = null }) => {
  const baseVersion = `${major}.${minor}.${patch}`;
  return channel ? `${baseVersion}-${channel}.${prereleaseNumber}` : baseVersion;
};

const toStableCore = (version) => ({
  major: version.major,
  minor: version.minor,
  patch: version.patch,
  channel: null,
  prereleaseNumber: null
});

const bumpStableCore = (version, bump) => {
  const stableVersion = toStableCore(version);

  switch (bump) {
    case 'major':
      return { major: stableVersion.major + 1, minor: 0, patch: 0, channel: null, prereleaseNumber: null };
    case 'minor':
      return { major: stableVersion.major, minor: stableVersion.minor + 1, patch: 0, channel: null, prereleaseNumber: null };
    case 'patch':
      return { major: stableVersion.major, minor: stableVersion.minor, patch: stableVersion.patch + 1, channel: null, prereleaseNumber: null };
    default:
      throw new Error(`Unsupported stable bump "${bump}".`);
  }
};

const bumpVersion = (version, bump) => {
  const parsed = parseVersion(version);

  switch (bump) {
    case 'alpha':
      if (parsed.channel === 'alpha') {
        return formatVersion({
          ...parsed,
          prereleaseNumber: (parsed.prereleaseNumber ?? 0) + 1
        });
      }

      return formatVersion({
        ...bumpStableCore(parsed, 'patch'),
        channel: 'alpha',
        prereleaseNumber: 1
      });
    case 'beta':
      if (parsed.channel === 'beta') {
        return formatVersion({
          ...parsed,
          prereleaseNumber: (parsed.prereleaseNumber ?? 0) + 1
        });
      }

      if (parsed.channel === 'alpha') {
        return formatVersion({
          ...toStableCore(parsed),
          channel: 'beta',
          prereleaseNumber: 1
        });
      }

      return formatVersion({
        ...bumpStableCore(parsed, 'patch'),
        channel: 'beta',
        prereleaseNumber: 1
      });
    case 'stable':
      if (parsed.channel) {
        return formatVersion(toStableCore(parsed));
      }

      return formatVersion(bumpStableCore(parsed, 'patch'));
    case 'major':
      return formatVersion(bumpStableCore(parsed, 'major'));
    case 'minor':
      return formatVersion(bumpStableCore(parsed, 'minor'));
    case 'patch':
      return formatVersion(bumpStableCore(parsed, 'patch'));
    default:
      throw new Error(`Unsupported bump type "${bump}".`);
  }
};

const updateJsonVersion = (filePath, nextVersion) => {
  if (!existsSync(filePath)) {
    return false;
  }

  const content = JSON.parse(readFileSync(filePath, 'utf8'));
  content.version = nextVersion;
  writeFileSync(filePath, `${JSON.stringify(content, null, 2)}\n`, 'utf8');
  return true;
};

try {
  runGit(['rev-parse', '--is-inside-work-tree']);
} catch {
  console.error('Git repository not found. Run this script from the project root.');
  process.exit(1);
}

const currentVersion = JSON.parse(readFileSync(packageJsonPath, 'utf8')).version;
const nextVersion = bumpVersion(currentVersion, rawBump);
const nextTag = `v${nextVersion}`;

if (!options.allowDirty) {
  const status = runGit(['status', '--porcelain']);

  if (status) {
    console.error('Working tree is not clean. Commit or stash changes before creating a release tag.');
    process.exit(1);
  }
}

const existingTag = runGit(['tag', '--list', nextTag]);

if (existingTag) {
  console.error(`Git tag ${nextTag} already exists.`);
  process.exit(1);
}

if (options.dryRun) {
  console.log(`Current version: ${currentVersion}`);
  console.log(`Next version: ${nextVersion}`);
  console.log(`Next tag: ${nextTag}`);
  console.log(options.push
    ? 'Dry run only. Push would target origin with --follow-tags.'
    : 'Dry run only. No files or git objects were changed.');
  process.exit(0);
}

updateJsonVersion(packageJsonPath, nextVersion);
updateJsonVersion(packageLockPath, nextVersion);

runGit(['add', 'package.json']);

if (existsSync(packageLockPath)) {
  runGit(['add', 'package-lock.json']);
}

runGit(['commit', '-m', `chore(release): ${nextTag}`]);
runGit(['tag', '-a', nextTag, '-m', nextTag]);

console.log(`Created release ${nextTag}.`);

if (options.push) {
  const currentBranch = runGit(['branch', '--show-current']);

  if (!currentBranch) {
    console.error('Cannot push from a detached HEAD. Checkout a branch first.');
    process.exit(1);
  }

  runGit(['push', 'origin', currentBranch, '--follow-tags']);
  console.log(`Pushed ${currentBranch} and ${nextTag} to origin.`);
} else {
  console.log(`Next step: git push origin HEAD --follow-tags`);
}
