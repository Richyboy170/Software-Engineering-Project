// QO-F01: decides whether the login page shows the "Demo Evaluator Quick Fill"
// buttons. The buttons fill the local development password, which does not
// match the password used in the deployed Cloud Run environment.
export interface DemoPresetEnv {
  DEV?: boolean;
}

export function isDemoQuickFillEnabled(_env: DemoPresetEnv): boolean {
  return true;
}
