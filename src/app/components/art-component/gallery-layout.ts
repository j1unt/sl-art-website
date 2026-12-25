export interface Tile {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface GalleryLayout {
  /** One tile per image, in the same order as the ratios passed in. */
  tiles: Tile[];
  height: number;
}

/** How much taller than the target a row may grow before it's left short of the full width. */
const MAX_STRETCH = 1.5;
/** How strongly empty space at the sides of a row is avoided, relative to uneven row heights. */
const EMPTY_SPACE_WEIGHT = 4;

/**
 * Arranges images into rows that span the full width, without cropping or reordering them.
 *
 * Images in a row share a height, chosen so that the row exactly fills the width. That leaves only
 * where to break the rows, so every possible break is scored by how far each row strays from
 * `targetHeight`, and the best overall combination is used (rather than greedily filling one row at
 * a time, which tends to leave an awkward last row).
 *
 * The tradeoff for keeping the order is that row heights vary, and that a row which would have to
 * be blown up too much to fill the width (e.g. a lone portrait) is centered with space beside it.
 *
 * @param ratios width / height of each image, in display order
 */
export function layoutGallery(
  ratios: number[],
  containerWidth: number,
  targetHeight: number,
  gap: number,
): GalleryLayout {
  if (containerWidth <= 0 || ratios.length === 0) {
    return { tiles: [], height: 0 };
  }

  // best[end] is the cheapest way to arrange the first `end` images; its last row begins at `start`
  const best = [{ cost: 0, start: 0, rowHeight: 0 }];
  for (let end = 1; end <= ratios.length; end++) {
    best[end] = { cost: Infinity, start: end - 1, rowHeight: 0 };
    let ratioSum = 0;
    for (let start = end - 1; start >= 0; start--) {
      ratioSum += ratios[start];
      const available = containerWidth - gap * (end - start - 1);
      if (available <= 0) break;

      const rowHeight = Math.min(available / ratioSum, targetHeight * MAX_STRETCH);
      const heightError = rowHeight / targetHeight - 1;
      const emptySpace = 1 - (rowHeight * ratioSum) / available;
      const cost = best[start].cost + heightError ** 2 + EMPTY_SPACE_WEIGHT * emptySpace ** 2;
      if (cost < best[end].cost) {
        best[end] = { cost, start, rowHeight };
      }
    }
  }

  // Walk back through the chosen breaks to recover the rows
  const rows: { start: number; end: number; height: number }[] = [];
  for (let end = ratios.length; end > 0; end = best[end].start) {
    rows.unshift({ start: best[end].start, end, height: best[end].rowHeight });
  }

  const tiles: Tile[] = [];
  let top = 0;
  for (const { start, end, height } of rows) {
    const widths = ratios.slice(start, end).map((ratio) => ratio * height);
    const rowWidth = widths.reduce((sum, width) => sum + width, gap * (widths.length - 1));
    let left = (containerWidth - rowWidth) / 2;
    for (const width of widths) {
      tiles.push({ left, top, width, height });
      left += width + gap;
    }
    top += height + gap;
  }
  return { tiles, height: top - gap };
}
