export interface Artwork {
  /**
   * Used in the URL of the fullscreen view, e.g. /art/4. Unrelated to the display order: when
   * reordering, keep each work's id the same so that existing links still lead to it.
   */
  id: number;
  source: string;
  /** Pixel dimensions of the image file. Only the ratio matters; it lets the gallery be laid out before images load. */
  width: number;
  height: number;
  name: string;
  type: string;
  size: string;
  availability: 'for sale' | 'not for sale';
}

/**
 * Every work in the portfolio. The order of this list is the order they're displayed in.
 * TODO: names, types, sizes and availability are placeholders, replace with the real details.
 */
export const ARTWORKS: Artwork[] = [
  {
    id: 1,
    source: 'img/image0.jpeg',
    width: 2195,
    height: 1658,
    name: 'Lighthouse Path',
    type: 'oil on canvas',
    size: '24x18',
    availability: 'for sale',
  },
  {
    id: 2,
    source: 'img/image1.jpeg',
    width: 2176,
    height: 1559,
    name: 'House on the Hill',
    type: 'oil on canvas',
    size: '14x10',
    availability: 'for sale',
  },
  {
    id: 3,
    source: 'img/image2.jpeg',
    width: 3482,
    height: 1649,
    name: 'Cottages at Dusk',
    type: 'oil on canvas',
    size: '30x14',
    availability: 'not for sale',
  },
  {
    id: 4,
    source: 'img/image3.jpeg',
    width: 1784,
    height: 2378,
    name: 'Red Boats',
    type: 'oil on canvas',
    size: '12x16',
    availability: 'for sale',
  },
  {
    id: 5,
    source: 'img/image4.jpeg',
    width: 2334,
    height: 3093,
    name: 'Yellow House',
    type: 'oil on canvas',
    size: '12x16',
    availability: 'not for sale',
  },
];
