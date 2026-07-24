import { $ } from '../core/dom.js';
import { BOOKS_PER_PAGE } from '../core/config.js';

// trying to make the date look like yyyy-mm-dd for the api
function normalizeDateForApi(dateValue) {
    if (!dateValue) {
        return '';
    }

    // already in the right format
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
        return dateValue;
    }

    var d = new Date(dateValue);

    // if it couldn't parse it just return whatever we get
    if (isNaN(d.getTime())) {
        return dateValue;
    }

    var year = d.getFullYear();
    var month = d.getMonth() + 1;
    var day = d.getDate();

    // pad with zero if needed
    if (month < 10) month = '0' + month;
    if (day < 10) day = '0' + day;

    return year + '-' + month + '-' + day;
}

export function showBooksLoading() {
    $('#booksGrid').html(
        '<div class="col-12 text-center py-5">' +
            '<div class="spinner-border"></div>' +
            '<p>Loading books...</p>' +
        '</div>'
    );
}

export function showBooksError(textStatus) {
    var html = '<div class="col-12 alert alert-danger">' +
        'Failed to load books.<br>' +
        '<small>Error: ' + textStatus + '</small><br>' +
        '<small>Check console (F12) for details</small>' +
    '</div>';

    $('#booksGrid').html(html);
}

export function renderBooks(allBooks, currentPage, onBookSelected) {
    var $grid = $('#booksGrid');
    $grid.empty();

    var start = (currentPage - 1) * BOOKS_PER_PAGE;
    var end = start + BOOKS_PER_PAGE;
    var booksToShow = allBooks.slice(start, end);

    // build the cards one by one
    for (var i = 0; i < booksToShow.length; i++) {
        var book = booksToShow[i];
        var imageUrl = book.book_image || '';

        var cardHtml = '<div class="col">' +
            '<div class="card book-card h-100" data-isbn="' + book.primary_isbn13 + '">' +
                '<div class="book-image-frame">' +
                    '<div class="book-image-spinner spinner-border spinner-border-sm" role="status" aria-label="Loading image"></div>' +
                    '<img src="' + imageUrl + '" class="card-img-top js-book-cover" alt="' + book.title + '">' +
                '</div>' +
                '<div class="card-body">' +
                    '<h6 class="card-title">' + book.title + '</h6>' +
                    '<p class="card-text text-muted">' + book.author + '</p>' +
                '</div>' +
            '</div>' +
        '</div>';

        $grid.append(cardHtml);
    }

    //spinner for slow downloads, show the spinner until the image is loaded or fails
    $grid.find('.js-book-cover').each(function () {
        var $img = $(this);
        var $frame = $img.closest('.book-image-frame');

        function stopLoading() {
            $frame.addClass('is-loaded');
        }

        if (this.complete) {
            stopLoading();
        } else {
            $img.one('load', stopLoading);
            $img.one('error', stopLoading);
        }
    });

    // click handler for the cards
    $grid.off('click', '.book-card').on('click', '.book-card', function () {
        var isbn = $(this).attr('data-isbn') || '';
        var foundBook = null;

        // find the matching book
        for (var j = 0; j < allBooks.length; j++) {
            if (allBooks[j].primary_isbn13 === isbn) {
                foundBook = allBooks[j];
                break;
            }
        }

        if (foundBook && typeof onBookSelected === 'function') {
            onBookSelected(foundBook);
        }
    });
}

export function readBooksFilters() {
    var category = $('#selectedCategory').val();
    var rawDate = $('#datePicker').val().trim();
    var date = normalizeDateForApi(rawDate);

    return {
        category: category,
        date: date
    };
}