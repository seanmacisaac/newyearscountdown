export interface View {
  element: HTMLElement;
  update?: (now: number) => void;
  /** Runs once on screen and again whenever the window changes size. */
  layout?: () => void;
  mounted?: () => void;
  dispose?: () => void;
}
