import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bindPagination, renderPagination } from '../js/modules/features/pagination.js';

describe('pagination module', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <nav id="pagination" class="d-none">
        <ul class="pagination"></ul>
      </nav>
    `;
  });

  it('shows and renders page links based on total books', () => {
    renderPagination(20, 2);

    const nav = document.getElementById('pagination');
    const links = document.querySelectorAll('#pagination .page-link');
    const active = document.querySelector('#pagination .page-item.active .page-link');

    expect(nav.classList.contains('d-none')).toBe(false);
    expect(links.length).toBe(3);
    expect(active.textContent).toBe('2');
  });

  it('emits page changes through callback', () => {
    const onPageChange = vi.fn();
    bindPagination(onPageChange);
    renderPagination(20, 1);

    const secondPage = Array.from(document.querySelectorAll('#pagination .page-link')).find(
      link => link.textContent === '2'
    );

    secondPage.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
