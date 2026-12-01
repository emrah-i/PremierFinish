import { describe, expect, it } from 'vitest';
import { site } from '../src/shared/content';

describe('collected reviews', () => {
  it('loads the complete supplied collection and derives its aggregate', () => {
    expect(site.reviews.entries).toHaveLength(50);
    expect(site.reviews.count).toBe(50);
    expect(site.reviews.rating).toBe(4.9);
    expect(site.reviews.entries.filter(review => review.text === null)).toHaveLength(3);
    expect(site.reviews.entries.some(review => review.author === 'Bethany Moore')).toBe(false);
    expect(site.reviews.entries.slice(-2).map(review => review.author)).toEqual(['Monica James', 'David Thompson']);
    expect(new Set(site.reviews.entries.map(review => JSON.stringify(review))).size).toBe(50);
  });
});
