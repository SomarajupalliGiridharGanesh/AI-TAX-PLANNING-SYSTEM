import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { createInitialDemoReports } from '../lib/sampleData';
import type { SavedReport } from '../types/tax';

const dir = path.join(process.cwd(), 'data');
const file = path.join(dir, 'reports.json');
const state = globalThis as typeof globalThis & { fiaReportQueue?: Promise<unknown> };

// Serialize updates in this local server process.
function enqueue<T>(work: () => Promise<T>): Promise<T> {
  const next = (state.fiaReportQueue ?? Promise.resolve()).then(work, work);
  state.fiaReportQueue = next.then(() => undefined, () => undefined);
  return next;
}

async function writeReports(reports: SavedReport[]) {
  await mkdir(dir, { recursive: true });
  const temp = file + '.tmp';
  await writeFile(temp, JSON.stringify(reports, null, 2), 'utf8');
  await rename(temp, file);
}

async function readReports(): Promise<SavedReport[]> {
  try {
    return JSON.parse(await readFile(file, 'utf8')) as SavedReport[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    const initial = createInitialDemoReports();
    await writeReports(initial);
    return initial;
  }
}

export const reportStore = {
  list: () => enqueue(readReports),
  add: (report: SavedReport) => enqueue(async () => {
    const reports = await readReports();
    await writeReports([report, ...reports]);
    return report;
  }),
  remove: (id: string) => enqueue(async () => {
    const reports = (await readReports()).filter(report => report.id !== id);
    await writeReports(reports);
    return reports;
  }),
};
