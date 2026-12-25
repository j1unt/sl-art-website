import { layoutGallery } from './gallery-layout';

describe('layoutGallery', () => {
  const ratios = [1.32, 1.4, 2.11, 0.75, 0.75, 1, 3, 0.5];

  it.each([320, 768, 1400])('should fill rows in order at a width of %i', (width) => {
    const { tiles, height } = layoutGallery(ratios, width, 300, 10);
    expect(tiles.length).toBe(ratios.length);

    tiles.forEach((tile, i) => {
      expect(tile.width / tile.height).toBeCloseTo(ratios[i]);
      expect(tile.left).toBeGreaterThanOrEqual(-0.001);
      expect(tile.left + tile.width).toBeLessThanOrEqual(width + 0.001);
      expect(tile.top + tile.height).toBeLessThanOrEqual(height + 0.001);

      const next = tiles[i + 1];
      if (next?.top === tile.top) {
        expect(next.left).toBeCloseTo(tile.left + tile.width + 10);
      } else if (next) {
        expect(next.top).toBeCloseTo(tile.top + tile.height + 10);
      }
    });
  });

  it('should leave no space at the sides when rows can fill the width', () => {
    const { tiles } = layoutGallery([1.32, 1.4, 2.11, 0.75, 0.75], 1400, 380, 10);
    for (const top of new Set(tiles.map((tile) => tile.top))) {
      const row = tiles.filter((tile) => tile.top === top);
      expect(row[0].left).toBeCloseTo(0);
      expect(row.at(-1)!.left + row.at(-1)!.width).toBeCloseTo(1400);
    }
  });

  it('should center a lone image instead of blowing it up', () => {
    const { tiles } = layoutGallery([0.75], 1400, 300, 10);
    expect(tiles[0].height).toBe(450);
    expect(tiles[0].left).toBeCloseTo((1400 - tiles[0].width) / 2);
  });

  it('should handle having nothing to lay out', () => {
    expect(layoutGallery([], 1400, 300, 10)).toEqual({ tiles: [], height: 0 });
    expect(layoutGallery(ratios, 0, 300, 10)).toEqual({ tiles: [], height: 0 });
  });
});
