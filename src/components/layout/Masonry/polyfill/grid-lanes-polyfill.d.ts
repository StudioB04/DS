declare module "grid-lanes-polyfill" {
  export interface GridLanesOptions {
    force?: boolean;
  }

  export class GridLanesLayout {
    constructor(container: HTMLElement, options?: GridLanesOptions);
    refresh(): void;
    destroy(): void;
  }

  export function supportsGridLanes(): boolean;
  export function apply(element: HTMLElement, options?: GridLanesOptions): GridLanesLayout;
}
