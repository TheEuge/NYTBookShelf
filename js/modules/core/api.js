import { $ } from './dom.js';
import { API_KEY, BASE_URL } from './config.js';

// gets the overview lists
export function getOverviewLists() {
    return $.get(BASE_URL + '/lists/overview.json?api-key=' + API_KEY);
}

// get books for a specific date + category
export function getBooksByDateAndCategory(date, category) {
    var url = BASE_URL + '/lists/' + date + '/' + category + '.json?api-key=' + API_KEY;
    return $.get(url);
}

// reviews by isbn
export function getReviewsByIsbn(isbn) {
    return $.ajax({
        url: BASE_URL + '/reviews.json?isbn=' + encodeURIComponent(isbn) + '&api-key=' + API_KEY,
        method: 'GET'
    });
}

// reviews by title and author
export function getReviewsByTitleAndAuthor(title, author) {
    // build the query string manually
    var query = 'title=' + encodeURIComponent(title) + '&api-key=' + API_KEY;

    if (author) {
        query += '&author=' + encodeURIComponent(author);
    }

    return $.ajax({
        url: BASE_URL + '/reviews.json?' + query,
        method: 'GET'
    });
}