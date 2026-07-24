import { $, bootstrap } from '../core/dom.js';

export function showModal(book) {
    // fill in the basic info
    $('#modalTitle').text(book.title);

    var $modalCover = $('#modalCover');
    var $modalCoverFrame = $('#modalCoverFrame');
    $modalCoverFrame.removeClass('is-loaded');

    // reset handlers first so each opened book has a clean loading flow
    $modalCover.off('load error');
    $modalCover.one('load', function () {
        $modalCoverFrame.addClass('is-loaded');
    });
    $modalCover.one('error', function () {
        $modalCoverFrame.addClass('is-loaded');
    });

    $modalCover.attr('src', book.book_image || '');
    if ($modalCover[0] && $modalCover[0].complete) {
        $modalCoverFrame.addClass('is-loaded');
    }
    $('#modalAuthor').text(book.author);

    // publisher might be missing
    if (book.publisher) {
        $('#modalPublisher').text(book.publisher);
    } else {
        $('#modalPublisher').text('N/A');
    }

    // description
    if (book.description) {
        $('#modalDescription').text(book.description);
    } else {
        $('#modalDescription').text('No description.');
    }

    // amazon link
    var buyHtml = '';
    if (book.amazon_product_url) {
        buyHtml = '<a href="' + book.amazon_product_url + '" target="_blank" class="btn btn-outline-primary">Buy on Amazon</a>';
    } else {
        buyHtml = '<p>No links available.</p>';
    }
    $('#buyLinks').html(buyHtml);

    // reviews start as loading
    $('#reviewsList').html('<p>Loading reviews...</p>');

    // open the modal
    var modalEl = document.getElementById('bookModal');
    var modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
}