// The three setup steps, in order.
export type SetupStep = 1 | 2 | 3;

export const SETUP_STEPS = [
  { step: 1, labelKey: 'weddingSetup.steps.wedding' },
  { step: 2, labelKey: 'weddingSetup.steps.address' },
  { step: 3, labelKey: 'weddingSetup.steps.look' },
] as const satisfies readonly { step: SetupStep; labelKey: string }[];
