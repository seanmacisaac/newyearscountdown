import type { Celebrant } from "../schedule";

type Child = Node | string | undefined | false;

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const element = Object.assign(document.createElement(tag), props);
  element.append(
    ...children.filter((child): child is Node | string => Boolean(child)),
  );
  return element;
}

export const flag = (code: string, name: string): HTMLImageElement =>
  h("img", {
    className: "flag",
    src: `flags/${code}.png`,
    alt: `Flag of ${name}`,
  });

export const celebrantRow = ({ code, name, place }: Celebrant): HTMLElement => {
  const row = h(
    "li",
    {},
    flag(code, name),
    h(
      "span",
      { className: "name" },
      name,
      place ? h("small", {}, place) : undefined,
    ),
  );
  row.dataset.code = code;
  return row;
};

const MAX_ROWS_IN_ONE_COLUMN = 4;

/** Lays the list out in whichever column count allows the biggest text without overflowing. */
export function fitList(list: HTMLElement): void {
  const count = list.childElementCount;
  const columnOptions = count <= MAX_ROWS_IN_ONE_COLUMN ? [1] : [2, 3];
  const apply = (columns: number, size: number) => {
    list.style.gridTemplateRows = `repeat(${Math.ceil(count / columns)}, auto)`;
    list.style.fontSize = `${size}px`;
  };
  let best = { columns: 1, size: 0 };
  for (const columns of columnOptions) {
    let low = 8;
    let high = Math.max(low, list.clientHeight / 4);
    while (high - low > 1) {
      const size = (low + high) / 2;
      apply(columns, size);
      const fits =
        list.scrollHeight <= list.clientHeight &&
        list.scrollWidth <= list.clientWidth;
      if (fits) low = size;
      else high = size;
    }
    if (low > best.size) best = { columns, size: low };
  }
  apply(best.columns, best.size);
}
