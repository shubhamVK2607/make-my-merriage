// Runs once before all server tests: starts an in-memory MongoDB as a one-node replica set
// (transactions need a replica set) and shares its address with the test files.
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  export interface ProvidedContext {
    mongoUri: string;
  }
}

export default async function setup(project: TestProject) {
  const replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  project.provide('mongoUri', replSet.getUri('mmm_test'));
  return async () => {
    await replSet.stop();
  };
}
