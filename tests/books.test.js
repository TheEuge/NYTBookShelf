import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readBooksFilters, renderBooks } from '../js/modules/features/books.js';

// Mock the DOM manipulation functions used for the expected behaviour
describe('books module', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <input id="selectedCategory" value="hardcover-fiction" />
      <input id="datePicker" value="07/23/2026" />
      <div id="booksGrid"></div>
    `;
  });

  it('normalizes date and reads selected filters', () => {
    const filters = readBooksFilters();

    expect(filters.category).toBe('hardcover-fiction');
    expect(filters.date).toBe('2026-07-23');
  });

  it('renders current page and calls selection callback', () => {
    const books = [
      {
        primary_isbn13: '9780000000001',
        title: 'Book 1',
        author: 'Author 1',
        book_image: 'https://example.com/1.jpg',
      },
      {
        primary_isbn13: '9780000000002',
        title: 'Book 2',
        author: 'Author 2',
        book_image: 'https://example.com/2.jpg',
      },
    ];

    const onBookSelected = vi.fn();
    renderBooks(books, 1, onBookSelected);

    const cards = document.querySelectorAll('#booksGrid .book-card');
    expect(cards.length).toBe(2);

    cards[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(onBookSelected).toHaveBeenCalledTimes(1);
    expect(onBookSelected).toHaveBeenCalledWith(books[0]);
  });
});
