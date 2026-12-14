import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

interface Contribution {
  sha: string;
  name: string;
  login?: string;
  avatarUrl?: string;
  profileUrl?: string;
  date: string;
}

interface CourseUpdate {
  sha: string;
  date: string;
  author: string;
  authorUrl?: string;
  message: string;
  url: string;
  sources: string[];
}

interface SourceResult {
  records: CourseUpdate[];
  contributions: Contribution[];
  ok: boolean;
  complete: boolean;
}

interface MergedContributor {
  key: string;
  name: string;
  login?: string;
  avatarUrl?: string;
  profileUrl?: string;
  commits: number;
  lastDate: string;
}

interface CourseSummary {
  records: CourseUpdate[];
  contributors: MergedContributor[];
  contributorsIncomplete: boolean;
  unavailable: boolean;
}

interface CourseHistoryModule {
  toContributorCommits(commit: {
    sha: string;
    commit: {
      author: { name: string; email: string; date: string };
      message: string;
    };
    author?: { login: string; avatar_url?: string; html_url?: string } | null;
  }): Contribution[];
  mergeUpdates(updates: CourseUpdate[]): CourseUpdate[];
  mergeContributors(contributions: Contribution[]): MergedContributor[];
  summarizeCourseHistory(results: SourceResult[], manifestOk?: boolean): CourseSummary;
}

const history = await import(
  new URL('../../scripts/build-course-history.mjs', import.meta.url).href
) as unknown as CourseHistoryModule;

const {
  toContributorCommits,
  mergeUpdates,
  mergeContributors,
  summarizeCourseHistory,
} = history;

const contribution = (overrides: Partial<Contribution> = {}): Contribution => ({
  sha: 'commit-1',
  name: 'Alice Example',
  login: 'alice',
  date: '2026-12-14T08:00:00.000Z',
  ...overrides,
});

const update = (
  sha: string,
  date: string,
  sources: string[],
): CourseUpdate => ({
  sha,
  date,
  author: 'alice',
  message: 'Update course material',
  url: 'https://github.com/example/repo/commit/' + sha,
  sources,
});

describe('course history aggregation', () => {
  it('deduplicates the same commit found through multiple Git paths and merges source labels', () => {
    const merged = mergeUpdates([
      update('same-sha', '2026-12-14T08:00:00.000Z', ['课程内容']),
      update('same-sha', '2026-12-14T08:00:00.000Z', ['附件 · sunmiao0301']),
      update('newer-sha', '2026-12-15T08:00:00.000Z', ['课程内容']),
    ]);

    expect(merged.map((record) => record.sha)).toEqual(['newer-sha', 'same-sha']);
    expect(merged.find((record) => record.sha === 'same-sha')?.sources)
      .toEqual(['课程内容', '附件 · sunmiao0301']);
  });

  it('recognizes GitHub noreply logins and Co-authored-by contributors', () => {
    const contributors = toContributorCommits({
      sha: 'coauthored-sha',
      commit: {
        author: {
          name: 'Alice Example',
          email: '123456+alice@users.noreply.github.com',
          date: '2026-12-14T08:00:00.000Z',
        },
        message: [
          'docs: update course notes',
          '',
          'Co-authored-by: Bob Example <987654+bob@users.noreply.github.com>',
        ].join('\n'),
      },
      author: {
        login: 'alice',
        avatar_url: 'https://github.com/alice.png',
        html_url: 'https://github.com/alice',
      },
    });

    expect(contributors.map(({ name, login }) => ({ name, login }))).toEqual([
      { name: 'Alice Example', login: 'alice' },
      { name: 'Bob Example', login: 'bob' },
    ]);
  });

  it('counts a contributor once per commit even when the same commit appears more than once', () => {
    const merged = mergeContributors([
      contribution({ sha: 'same-sha', name: 'Alice Example', login: 'alice' }),
      contribution({ sha: 'same-sha', name: 'Alice E.', login: 'ALICE' }),
      contribution({
        sha: 'another-sha',
        name: 'Alice Example',
        login: 'alice',
        date: '2026-12-15T08:00:00.000Z',
      }),
    ]);

    expect(merged).toHaveLength(1);
    expect(merged[0].login).toBe('alice');
    expect(merged[0].commits).toBe(2);
    expect(merged[0].lastDate).toBe('2026-12-15T08:00:00.000Z');
  });

  it('does not merge different GitHub accounts that happen to share a display name', () => {
    const merged = mergeContributors([
      contribution({ sha: 'first', name: 'Alex Chen', login: 'alex-one' }),
      contribution({ sha: 'second', name: 'Alex Chen', login: 'alex-two' }),
    ]);

    expect(merged).toHaveLength(2);
    expect(merged.map((person) => person.login).sort()).toEqual(['alex-one', 'alex-two']);
  });

  it('keeps successful source data while marking the course history incomplete if another source fails', () => {
    const summary = summarizeCourseHistory([
      {
        records: [update('available-sha', '2026-12-14T08:00:00.000Z', ['课程内容'])],
        contributions: [contribution({ sha: 'available-sha' })],
        ok: true,
        complete: true,
      },
      {
        records: [],
        contributions: [],
        ok: false,
        complete: false,
      },
    ]);

    expect(summary.records.map((record) => record.sha)).toEqual(['available-sha']);
    expect(summary.contributors).toHaveLength(1);
    expect(summary.unavailable).toBe(false);
    expect(summary.contributorsIncomplete).toBe(true);
  });

  it('distinguishes fully unavailable data and an invalid attachment manifest', () => {
    const unavailable = summarizeCourseHistory([{
      records: [],
      contributions: [],
      ok: false,
      complete: false,
    }]);
    const invalidManifest = summarizeCourseHistory([{
      records: [],
      contributions: [],
      ok: true,
      complete: true,
    }], false);

    expect(unavailable.unavailable).toBe(true);
    expect(unavailable.contributorsIncomplete).toBe(true);
    expect(invalidManifest.unavailable).toBe(false);
    expect(invalidManifest.contributorsIncomplete).toBe(true);
  });
});

describe('course update link styles', () => {
  const globalCss = readFileSync(new URL('../styles/base.css', import.meta.url), 'utf8');
  const component = readFileSync(new URL('../components/CourseUpdateHistory.tsx', import.meta.url), 'utf8');
  const componentCss = readFileSync(new URL('../components/CourseUpdateHistory.css', import.meta.url), 'utf8');

  it('excludes both course-history links from the global page-link selectors', () => {
    const selectors = globalCss.split('\n').filter((line) => line.startsWith('.page a:not('));

    expect(selectors).toHaveLength(2);
    expect(selectors.every((selector) => selector.includes(':not(.course-update-link)'))).toBe(true);
    expect(component.match(/className="course-update-link"/g)).toHaveLength(2);
    expect(componentCss).toContain('.course-update-meta a');
    expect(componentCss).toContain('.course-update-item > a');
  });
});
