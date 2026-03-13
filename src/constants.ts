export const GAME_CONSTANTS = {
  QUESTIONS_PER_GAME: 20,
  TIME_PER_QUESTION: 30,
  PASS_PERCENTAGE: 50,
  EXCELLENT_PERCENTAGE: 80,
};

export const API_CONSTANTS = {
  GAS_URL: (import.meta as any).env.VITE_GAS_URL || 'https://script.google.com/macros/s/AKfycbwCJc9WQAm47PoLUPczKAuvZXSw4jDyRtDmZXqUd-Lq0x_0SYQw6JRVu3ii68tYWcTp/exec',
};
