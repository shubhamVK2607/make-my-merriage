// The four wedding questions in the "Stop juggling" section, in chip order.
export const questions = ['haldi', 'replies', 'budget', 'tasks'] as const;
export type QuestionKey = (typeof questions)[number];
