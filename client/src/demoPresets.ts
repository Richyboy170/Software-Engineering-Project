// QO-F01: show seeded demo account email shortcuts only in development.
export interface DemoPresetEnv {
  DEV?: boolean;
}

export function isDemoQuickFillEnabled(env: DemoPresetEnv): boolean {
  return env.DEV === true;
}
