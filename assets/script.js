window.ready = function ready(callback) {
    // in case the document is already rendered
    if (document.readyState !== 'loading') {
        callback();
    }
    // modern browsers
    else if (document.addEventListener) {
        document.addEventListener('DOMContentLoaded', callback);
    }
    // IE <= 8
    else {
        document.attachEvent('onreadystatechange', function(){
            if (document.readyState === 'complete') callback();
        });
    }
};

const CATALOG_FOOTER = document.querySelector('.block-catalog__footer');
const CATALOG_ITEMS = document.querySelector('.block-catalog__items');
const TABS = document.querySelectorAll('.tabs__tab');

let items = [];
let activeTabId = 'all';
let countItemsVisible = 9;
let countItemsLoading = 3;

ready(async () => {
    async function getItems() {
        try {
            const response = await fetch('/assets/data.json');

            if (!response.ok) {
                throw new Error(`Ошибка сети: ${response.status}`);
            }

            const data = await response.json();
            return {
                success: true,
                data: Array.isArray(data) ? data : [],
                lengthData: data.length
            };
        }
        catch (error) {
            console.error('Ошибка при загрузке данных:', error);
            throw error;
        }
    }

    function renderCards(item) {
        CATALOG_ITEMS.insertAdjacentHTML('beforeend', `
            <div class="card" data-id="${item.badge.id}">
                <div class="card__image-wrapper">
                    <img class="card__image" src="${item.imageUrl}" alt="" width="390" height="240" loading="lazy" />
                </div>
                <div class="card__content">
                    <div class="card__badges">
                        <div class="badge badge-${item.badge.id}">${item.badge.name}</div>
                    </div>
                    <div class="card__title">${item.name}</div>
                    <div class="card__commerce">
                        <div class="card__price">
                            <div class="price">
                                <div class="price__suffix">$</div>
                                <div class="price__value">${item.price}</div>
                            </div>
                        </div>
                        <div class="card__author">by <span>${item.authorName}</span></div>
                    </div>
                </div>
            </div>
        `);
    }

    function activateTab(event) {
        TABS.forEach((tab) => {
            tab.classList.remove('tabs__tab_is-active');
        });
        event.classList.add('tabs__tab_is-active');
        activeTabId = event.dataset.id;
    }

    function handleInputOnSearch(event) {
        CATALOG_ITEMS.innerHTML = '';

        let filtered;
        if (activeTabId === 'all') {
            filtered = (items || [])
                .filter(el => el.name.toLowerCase().includes(event.value.toLowerCase()))
                .slice(0, countItemsVisible);
        } else {
            filtered = (items || [])
                .filter(el => el.badge?.id === activeTabId)
                .filter(el => el.name.toLowerCase().includes(event.value.toLowerCase()))
                .slice(0, countItemsVisible);
        }

        filtered.forEach(renderCards);

        toggleLoadMoreButton();
    }

    function handleClickOnTab(event) {
        activateTab(event);

        CATALOG_ITEMS.innerHTML = '';

        // Сбрасываем счетчик видимых элементов
        countItemsVisible = 9;

        let filtered;
        if (activeTabId === 'all') {
            filtered = (items || []).slice(0, countItemsVisible);
        } else {
            filtered = (items || [])
                .filter(el => el.badge?.id === activeTabId)
                .slice(0, countItemsVisible);
        }

        filtered.forEach(renderCards);

        toggleLoadMoreButton();

        document.querySelector('.search__input').value = '';
    }

    function handleClickOnButtonLoadMore() {
        let targetItems = [];
        if (activeTabId === 'all') {
            targetItems = items;
        } else {
            targetItems = items.filter(el => el.badge?.id === activeTabId);
        }

        const newItems = targetItems.slice(countItemsVisible, countItemsVisible + countItemsLoading);

        if (newItems.length === 0) return;

        newItems.forEach(renderCards);
        countItemsVisible += countItemsLoading;

        toggleLoadMoreButton();
    }

    function toggleLoadMoreButton() {
        let targetItems = [];
        if (activeTabId === 'all') {
            targetItems = items;
        } else {
            targetItems = items.filter(el => el.badge?.id === activeTabId);
        }

        if (countItemsVisible >= targetItems.length) {
            CATALOG_FOOTER.style.display = 'none';
        } else {
            CATALOG_FOOTER.style.display = '';
        }
    }

    try {
        let itemsResponse = await getItems();
        if (itemsResponse.success) {
            items = itemsResponse.data;

            let filtered;
            if (activeTabId === 'all') {
                filtered = items.slice(0, countItemsVisible);
            }
            else {
                filtered = items
                    .filter(el => el.badge?.id === activeTabId)
                    .slice(0, countItemsVisible);
            }

            filtered.forEach(renderCards);

            TABS.forEach((tab) => {
                if (tab.getAttribute("data-id") === activeTabId) {
                    tab.classList.add('tabs__tab_is-active');
                }

                tab.addEventListener('click', (event) => handleClickOnTab(event.currentTarget));
            });

            document.querySelector('.button-load-more').addEventListener('click', handleClickOnButtonLoadMore);

            document.querySelector('.search__input').addEventListener('input', (event) => handleInputOnSearch(event.currentTarget));

            toggleLoadMoreButton();
        }
    } catch (e) {
        console.error('Не удалось загрузить данные:', e);
    }
});
