export function positiveModulo(value: number, size: number): number {
  if (!Number.isInteger(size) || size <= 0) {
    throw new Error(`Modulo size must be a positive integer: ${size}`);
  }

  return ((value % size) + size) % size;
}

export function rotate<T>(items: readonly T[], start: number): T[] {
  if (items.length === 0) {
    return [];
  }

  const offset = positiveModulo(start, items.length);
  return [...items.slice(offset), ...items.slice(0, offset)];
}

export function itemAt<T>(items: readonly T[], index: number, start = 0): T {
  if (items.length === 0) {
    throw new Error("Cannot read from an empty modular list");
  }

  return items[positiveModulo(start + index, items.length)] as T;
}

export function zip<A, B>(a: readonly A[], b: readonly B[]): Array<readonly [A, B]> {
  if (a.length !== b.length) {
    throw new Error("Cannot zip arrays of different lengths");
  }

  return a.map((item, index) => [item, b[index] as B] as const);
}

export function shortestModularDistance(size: number, from: number, to: number): number {
  const a = positiveModulo(from, size);
  const b = positiveModulo(to, size);

  if (a === b) {
    return 0;
  }

  const direct = b - a;
  const wrapped = direct > 0 ? -(a + size - b) : b + size - a;
  return Math.abs(direct) > Math.abs(wrapped) ? wrapped : direct;
}

