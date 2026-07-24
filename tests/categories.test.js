import { beforeEach, describe, expect, it, vi } from 'vitest';
import { $, bootstrap } from '../js/modules/core/dom.js';
import { bindCategorySearch, renderCategories } from '../js/modules/features/categories.js';

describe('categories module', () => {
  let showSpy;
  let hideSpy;

  beforeEach(() => {
    document.body.innerHTML = `
      <div class="searchable-dropdown dropdown">
        <button class="dropdown-toggle" type="button"></button>
        <input id="categorySearch" value="" />
        <input id="selectedCategory" value="" />
        <ul id="categoryList"></ul>
      </div>
    `;

    showSpy = vi.fn();
    hideSpy = vi.fn();

    bootstrap.Dropdown.getOrCreateInstance = vi.fn(() => ({
      show: showSpy,
      hide: hideSpy,
    }));
  });

  it('renders unique sorted categories and selects one on click', () => {
    renderCategories([
      { list_name_encoded: 'hardcover-fiction', display_name: 'Hardcover Fiction' },
      { list_name_encoded: 'advice-how-to-and-miscellaneous', display_name: 'Advice, How-To & Misc.' },
      { list_name_encoded: 'hardcover-fiction', display_name: 'Hardcover Fiction Duplicate' },
    ]);

    const items = Array.from(document.querySelectorAll('#categoryList .dropdown-item'));
    expect(items.length).toBe(2);
    expect(items[0].textContent.trim()).toBe('Advice, How-To & Misc.');
    expect(items[1].textContent.trim()).toBe('Hardcover Fiction');

    items[1].dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(document.getElementById('selectedCategory').value).toBe('hardcover-fiction');
    expect(document.getElementById('categorySearch').value).toBe('Hardcover Fiction');
    expect(hideSpy).toHaveBeenCalledTimes(2);
  });

  it('filters categories, shows empty state for no match, and toggles dropdown visibility', () => {
    bindCategorySearch();
    renderCategories([
      { list_name_encoded: 'hardcover-fiction', display_name: 'Hardcover Fiction' },
      { list_name_encoded: 'hardcover-nonfiction', display_name: 'Hardcover Nonfiction' },
    ]);

    $('#categorySearch').val('zzzz');
    $('#categorySearch').trigger('input');

    const emptyState = document.querySelector('#categoryList .dropdown-empty-state');
    const regularItems = Array.from(document.querySelectorAll('#categoryList .dropdown-item:not(.dropdown-empty-state)'));

    expect(emptyState).not.toBeNull();
    expect(regularItems.every(item => item.style.display === 'none')).toBe(true);
    expect(showSpy).toHaveBeenCalled();

    $('#categorySearch').val('');
    $('#categorySearch').trigger('input');

    expect(hideSpy).toHaveBeenCalled();
  });
});
