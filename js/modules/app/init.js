//importing the required modules and functions from other files in the project
import { $ } from '../core/dom.js';
import { state } from '../core/state.js';
import { getOverviewLists, getBooksByDateAndCategory } from '../core/api.js';
import { bindCategorySearch, renderCategories, setCategoryLoadError, setCategoryLoading } from '../features/categories.js';
import { bindPagination, renderPagination } from '../features/pagination.js';
import { readBooksFilters, renderBooks, showBooksError, showBooksLoading } from '../features/books.js';
import { showModal } from '../features/modal.js';
import { loadBookReviews } from '../features/reviews.js';

// today's date in the format we need
function getTodayIsoDate() {
    var today = new Date();
    return today.toISOString().slice(0, 10);
}

function renderCurrentBooksPage() {
    // show the books and when someone clicks one open the modal + load reviews
    renderBooks(state.allBooks, state.currentPage, function(book) {
        showModal(book);
        // try isbn13 first, fallback to isbn10
        var isbn = book.primary_isbn13 || book.primary_isbn10;
        loadBookReviews(isbn, book.title, book.author);
    });

    renderPagination(state.allBooks.length, state.currentPage);
}

function handlePageChange(page) {
    state.currentPage = page;
    renderCurrentBooksPage();
}

function handleLoadBooks() {
    var filters = readBooksFilters();
    var category = filters.category;
    var date = filters.date;

    // basic input validation
    if (!category || !date) {
        alert('Please select both category and date!');
        return;
    }

    showBooksLoading();

    getBooksByDateAndCategory(date, category)
        .done(function(data) {
            // sometimes the books array is missing so just use empty
            if (data.results && data.results.books) {
                state.allBooks = data.results.books;
            } else {
                state.allBooks = [];
            }

            state.currentPage = 1;
            renderCurrentBooksPage();
        })
        .fail(function(jqXHR, textStatus) {
            // show any errors we get from the API call
            showBooksError(textStatus);
        });
}

function loadAndRenderCategories() {
    setCategoryLoading();

    getOverviewLists()
        .done(function(data) {
            var lists = [];
            if (data.results && data.results.lists) {
                lists = data.results.lists;
            }
            renderCategories(lists);
        })
        .fail(function() {
            setCategoryLoadError();
        });
}

export function initializeApp() {
    // setup search and pagination
    bindCategorySearch();
    bindPagination(handlePageChange);

    // load books button
    $('#loadBooksBtn').on('click', handleLoadBooks);

    // load the categories on start
    loadAndRenderCategories();

    // datepicker setup
    $('#datePicker').datepicker({
        format: 'yyyy-mm-dd',
        autoclose: true,
        todayHighlight: true,
        endDate: new Date() // don't allow future dates
    });

    // set today as default
    $('#datePicker').datepicker('update', getTodayIsoDate());
}