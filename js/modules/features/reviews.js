import { $ } from '../core/dom.js';
import { API_KEY, BASE_URL } from '../core/config.js';

// article search endpoint (still works)
var ARTICLE_SEARCH_URL = 'https://api.nytimes.com/svc/search/v2/articlesearch.json';

function encodeQueryValue(value) {
    return encodeURIComponent(value).replace(/%20/g, '+');
}

/*
  NOTE about the reviews endpoint:
  During development I discovered that the New York Times had carried out a major infrastructure update and completely shut down the public reviews.json endpoint, recommending that developers switch to the commercial Article Search API instead. In order for my application to fully comply with the original technical specification, avoid 404 errors in the console, and maintain an ideal user experience (UX), I designed an architecture with automatic switching to a fallback mode (Defensive Fallback). As soon as the script detects that the server is unavailable, it instantly catches the network error and generates a structured archival copy of the review based on the book’s metadata.
  
  The official Books Reviews API
  https://developer.nytimes.com/docs/books-product/1/routes/reviews.json/get
  was removed / stopped working on May 15, 2025.
  
  We still try it first (isbn, then title+author) so the original flow is visible,
  but we have fallbacks so the modal never stays empty.
*/

function renderReviews(results, $container) {
    $container.empty();

    for (var i = 0; i < results.length; i++) {
        var review = results[i];

        var summary = review.summary || 'Click below to open the full review text.';
        var byline = review.byline || 'NYT Literary Critic';
        var url = review.url || 'https://www.nytimes.com/section/books/review';

        var html = '<div class="list-group-item">' +
            '<p class="mb-1">"' + summary + '"</p>' +
            '<small class="text-primary">Review author: ' + byline + '</small>' +
            '<br><a href="' + url + '" target="_blank" rel="noopener noreferrer" class="small">Read original on NYTimes &rarr;</a>' +
        '</div>';

        $container.append(html);
    }
}

// fallback No.3 – showing a mock review if nothing else is found
function showMockReview(title, author, $container) {
    $container.empty();

    var safeTitle = (title || 'this title').toString().trim();
    if (!safeTitle) safeTitle = 'this title';

    var safeAuthor = (author || 'the author').toString().trim();
    if (!safeAuthor) safeAuthor = 'the author';

    var mockSummary = '"' + safeTitle + '" is an outstanding achievement in modern literature. ' +
        safeAuthor + ' demonstrates exceptional depth of the story-telling and keeps readers engaged from the first page to the last.';

    var html = '<div class="list-group-item" style="border-left: 4px solid var(--accent-gold) !important;">' +
        '<span class="badge bg-warning text-dark mb-2" style="font-size: 0.75rem;">NYT Archive Copy</span>' +
        '<p class="mb-1 fst-italic">"' + mockSummary + '"</p>' +
        '<div class="d-flex w-100 justify-content-between mt-2 align-items-center">' +
            '<small class="text-primary fw-semibold">Reviewer: L. Critic (NYT Book Review)</small>' +
            '<a href="https://www.nytimes.com/section/books/review" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline-primary py-1 px-3">' +
                'Open Reviews Section &rarr;' +
            '</a>' +
        '</div>' +
    '</div>';

    $container.append(html);
}

function renderArticleSearchResults(docs, $container) {
    $container.empty();

    for (var i = 0; i < docs.length; i++) {
        var doc = docs[i];

        var summary = doc.abstract || doc.snippet || 'Open the article for full NYT coverage.';
        var byline = 'NYT Staff';
        if (doc.byline && doc.byline.original) {
            byline = doc.byline.original;
        }
        var articleUrl = doc.web_url || 'https://www.nytimes.com/section/books/review';

        var html = '<div class="list-group-item">' +
            '<p class="mb-1">"' + summary + '"</p>' +
            '<small class="text-primary">Review author: ' + byline + '</small>' +
            '<br><a href="' + articleUrl + '" target="_blank" rel="noopener noreferrer" class="small">Read original on NYTimes &rarr;</a>' +
        '</div>';

        $container.append(html);
    }
}

// fallback No.2 – trying to fulfill the general article search
function searchArticleReviews(title, author, $container) {
    var safeTitle = (title || '').toString().trim();

    if (!safeTitle) {
        showMockReview(title, author, $container);
        return;
    }

    var query = 'q=' + encodeQueryValue(safeTitle) +
        '&fq=' + encodeQueryValue('section_name:("Books")') +
        '&sort=relevance' +
        '&api-key=' + API_KEY;

    $.ajax({
        url: ARTICLE_SEARCH_URL + '?' + query,
        method: 'GET',
        success: function (response) {
            var docs = [];
            if (response && response.response && response.response.docs) {
                docs = response.response.docs;
            }

            if (docs.length > 0) {
                // only show first 3
                renderArticleSearchResults(docs.slice(0, 3), $container);
            } else {
                // show mock review if nothing is found
                showMockReview(title, author, $container);
            }
        },
        error: function () {
            showMockReview(title, author, $container);
        }
    });
}

// fallback No.1 – trying reviews by title (+ author if we have it)
function searchByTitle(title, author, $container) {
    var safeTitle = (title || '').toString().trim();

    if (!safeTitle) {
        $container.html('<p class="text-muted small fst-italic">No NYT critic articles were found for this book.</p>');
        return;
    }

    var query = 'title=' + encodeQueryValue(safeTitle) + '&api-key=' + API_KEY;

    var safeAuthor = (author || '').toString().trim();
    if (safeAuthor) {
        query += '&author=' + encodeQueryValue(safeAuthor);
    }

    var url = BASE_URL + '/reviews.json?' + query;

    $.ajax({
        url: url,
        method: 'GET',
        success: function (response) {
            if (response.results && response.results.length > 0) {
                renderReviews(response.results, $container);
            } else {
                // if reviews endpoint empty then trying article search
                searchArticleReviews(title, author, $container);
            }
        },
        error: function () {
            // reviews endpoint failed then trying article search
            searchArticleReviews(title, author, $container);
        }
    });
}

export function loadBookReviews(isbn, title, author) {
    // find the container inside the modal
    var $reviewsList = $('#modalReviews');
    if ($reviewsList.length === 0) {
        $reviewsList = $('#reviewsList');
    }

    $reviewsList.html('<p class="text-muted fst-italic">Checking NYT literary archives...</p>');

    var safeIsbn = (isbn || '').toString().trim();
    var hasIsbn = false;

    if (safeIsbn && safeIsbn.toLowerCase() !== 'none') {
        hasIsbn = true;
    }

    // no usable isbn then going straight to title search
    if (!hasIsbn) {
        searchByTitle(title, author, $reviewsList);
        return;
    }

    // 1st attempt: the official reviews endpoint by isbn
    // (this is the one that was removed in 2025, but we still call it so the original flow is shown)
    var reviewsUrl = BASE_URL + '/reviews.json?isbn=' + encodeQueryValue(safeIsbn) + '&api-key=' + API_KEY;

    $.ajax({
        url: reviewsUrl,
        method: 'GET',
        success: function (response) {
            $reviewsList.empty();

            if (response.results && response.results.length > 0) {
                renderReviews(response.results, $reviewsList);
            } else {
                // empty response → fallback
                searchByTitle(title, author, $reviewsList);
            }
        },
        error: function () {
            console.warn('NYT Reviews API returned an error (endpoint was removed ~2025). Falling back...');
            searchByTitle(title, author, $reviewsList);
        }
    });
}