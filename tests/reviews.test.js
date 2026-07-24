import { beforeEach, describe, expect, it, vi } from 'vitest';
import { $ } from '../js/modules/core/dom.js';
import { loadBookReviews } from '../js/modules/features/reviews.js';

describe('reviews module', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="modalReviews"></div>';
    vi.restoreAllMocks();
  });

  it('renders NYT reviews when ISBN lookup succeeds with results', () => {
    vi.spyOn($, 'ajax').mockImplementation(options => {
      options.success({
        results: [
          {
            summary: 'Sharp and compelling.',
            byline: 'Critic One',
            url: 'https://example.com/review-1',
          },
        ],
      });
    });

    loadBookReviews('9780000000001', 'Book Title', 'Author Name');

    const html = document.getElementById('modalReviews').innerHTML;
    expect(html).toContain('Sharp and compelling.');
    expect(html).toContain('Review author: Critic One');
    expect(html).toContain('https://example.com/review-1');
    expect($.ajax).toHaveBeenCalledTimes(1);
    expect($.ajax.mock.calls[0][0].url).toContain('/reviews.json?isbn=9780000000001');
  });

  it('falls back to article search and then mock review when title search is empty', () => {
    const ajaxSpy = vi.spyOn($, 'ajax').mockImplementation(options => {
      if (options.url.includes('isbn=')) {
        options.error({ status: 404 });
        return;
      }

      if (options.url.includes('/reviews.json?title=')) {
        options.success({ results: [] });
        return;
      }

      options.success({ response: { docs: [] } });
    });

    loadBookReviews('9780000000002', 'Fallback Book', 'Fallback Author');

    const html = document.getElementById('modalReviews').innerHTML;
    expect(ajaxSpy).toHaveBeenCalledTimes(3);
    expect(ajaxSpy.mock.calls[0][0].url).toContain('isbn=9780000000002');
    expect(ajaxSpy.mock.calls[1][0].url).toContain('title=Fallback+Book');
    expect(ajaxSpy.mock.calls[2][0].url).toContain('/svc/search/v2/articlesearch.json');
    expect(html).toContain('NYT Archive Copy');
    expect(html).toContain('Fallback Book');
  });

  it('uses title search immediately when ISBN is missing', () => {
    const ajaxSpy = vi.spyOn($, 'ajax').mockImplementation(options => {
      options.success({
        results: [
          {
            summary: 'Title-only lookup works.',
            byline: 'Critic Two',
            url: 'https://example.com/review-2',
          },
        ],
      });
    });

    loadBookReviews('', 'No Isbn Book', 'Author Name');

    const html = document.getElementById('modalReviews').innerHTML;
    expect(ajaxSpy).toHaveBeenCalledTimes(1);
    expect(ajaxSpy.mock.calls[0][0].url).toContain('title=No+Isbn+Book');
    expect(html).toContain('Title-only lookup works.');
    expect(html).toContain('Review author: Critic Two');
  });
});
