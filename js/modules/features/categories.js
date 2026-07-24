import { $, bootstrap } from '../core/dom.js';

// class we use for the "nothing found" message
var EMPTY_STATE_CLASS = 'dropdown-empty-state';

function getDropdownInstance() {
    var toggle = document.querySelector('.searchable-dropdown .dropdown-toggle');
    if (!toggle) {
        return null;
    }
    return bootstrap.Dropdown.getOrCreateInstance(toggle);
}

function showCategoryDropdown() {
    var dropdown = getDropdownInstance();
    if (dropdown) {
        dropdown.show();
    }
}

function hideCategoryDropdown() {
    var dropdown = getDropdownInstance();
    if (dropdown) {
        dropdown.hide();
    }
}

function removeEmptyState() {
    $('#categoryList li.' + EMPTY_STATE_CLASS).remove();
}

function addEmptyState() {
    // only add it if it's not already there
    if ($('#categoryList li.' + EMPTY_STATE_CLASS).length > 0) {
        return;
    }

    var emptyItem = '<li class="dropdown-item text-muted disabled ' + EMPTY_STATE_CLASS + '">No categories found</li>';
    $('#categoryList').append(emptyItem);
}

function filterCategoryList(term) {
    var searchTerm = term.trim().toLowerCase();
    var visibleCount = 0;

    removeEmptyState();

    // go through all the real category items
    $('#categoryList li').not('.' + EMPTY_STATE_CLASS).each(function () {
        var text = $(this).text().toLowerCase();
        var matches = false;

        if (!searchTerm || text.indexOf(searchTerm) !== -1) {
            matches = true;
        }

        $(this).toggle(matches);

        if (matches) {
            visibleCount++;
        }
    });

    // if the search is empty just hide the dropdown
    if (!searchTerm) {
        hideCategoryDropdown();
        return;
    }

    // nothing matched → show the empty message
    if (visibleCount === 0) {
        addEmptyState();
    }

    showCategoryDropdown();
}

export function bindCategorySearch() {
    // when the user types
    $('#categorySearch').on('input', function () {
        $('#selectedCategory').val('');
        var value = $(this).val() || '';
        filterCategoryList(value);
    });

    // when in focus the input
    $('#categorySearch').on('focus', function () {
        var value = $(this).val() || '';
        filterCategoryList(value);
    });
}

export function setCategoryLoading() {
    $('#categoryList').html('<li class="dropdown-item text-muted">Loading categories...</li>');
}

export function setCategoryLoadError() {
    $('#categoryList').html('<li class="dropdown-item text-danger">Failed to load categories</li>');
}

export function renderCategories(lists) {
    $('#categoryList').empty();

    // remove duplicates by list_name_encoded
    var unique = {};

    for (var i = 0; i < lists.length; i++) {
        var list = lists[i];
        if (!unique[list.list_name_encoded]) {
            unique[list.list_name_encoded] = list;
        }
    }

    // turn into array and sort by name
    var sorted = [];
    for (var key in unique) {
        sorted.push(unique[key]);
    }

    sorted.sort(function (a, b) {
        return a.display_name.localeCompare(b.display_name);
    });

    // create the items
    for (var j = 0; j < sorted.length; j++) {
        var item = sorted[j];

        var $li = $('<li class="dropdown-item" data-encoded="' + item.list_name_encoded + '">' + item.display_name + '</li>');

        $li.on('click', function () {
            // the values from the current item so we close over them
            var encoded = item.list_name_encoded;
            var name = item.display_name;

            $('#selectedCategory').val(encoded);
            $('#categorySearch').val(name);
            hideCategoryDropdown();
        });

        //fixing loop closing over the last item
        (function (currentItem) {
            $li.off('click').on('click', function () {
                $('#selectedCategory').val(currentItem.list_name_encoded);
                $('#categorySearch').val(currentItem.display_name);
                hideCategoryDropdown();
            });
        })(item);

        $('#categoryList').append($li);
    }

    // apply current filter if there's already something typed
    var currentSearch = $('#categorySearch').val() || '';
    filterCategoryList(currentSearch);
}