import { createGtrCofModel, deriveGuitarDashboard, type DashboardViewModel } from "../app/model.ts";
import type { GuitarDashboardState } from "../core/state.ts";

export type StrudelGtrCofAdapter = {
  readonly derive: (state?: Partial<GuitarDashboardState>) => DashboardViewModel;
};

export function createStrudelGtrCofAdapter(): StrudelGtrCofAdapter {
  return {
    derive(state = {}) {
      return deriveGuitarDashboard(createGtrCofModel(state));
    }
  };
}
