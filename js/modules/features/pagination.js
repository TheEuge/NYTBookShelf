import { $ } from '../core/dom.js';
import { BOOKS_PER_PAGE } from '../core/config.js';

export function bindPagination(onPageChange) {
    // when someone clicks a page number
    $('#pagination').on('click', '.page-link', function (e) {
        e.preventDefault();

        var pageNum = Number($(this).text());

        // ignore if it's not a real number
        if (isNaN(pageNum)) {
            return;
        }

        if (typeof onPageChange === 'function') {
            onPageChange(pageNum);
        }
    });
}

export function renderPagination(totalBooks, currentPage) {
    var totalPages = Math.ceil(totalBooks / BOOKS_PER_PAGE);

    // hide pagination if there's only one page or zero pages
    if (totalPages <= 1) {
        $('#pagination').addClass('d-none');
        $('#pagination ul').empty();
        return;
    }

    $('#pagination').removeClass('d-none');

    // build the page buttons
    var html = '';
    for (var i = 1; i <= totalPages; i++) {
        var activeClass = '';
        if (i === currentPage) {
            activeClass = ' active';
        }

        html += '<li class="page-item' + activeClass + '">' +
                    '<a class="page-link" href="#">' + i + '</a>' +
                '</li>';
    }

    $('#pagination ul').html(html);
}