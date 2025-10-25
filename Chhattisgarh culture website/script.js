document.addEventListener('DOMContentLoaded', function () {

    // Debounce function (Improvement #1)
    function debounce(func, delay) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), delay);
        };
    }

    const searchInput = document.getElementById('searchInput');
    const searchButton = document.getElementById('searchButton');
    const searchResults = document.getElementById('searchResults');
    const districtGrid = document.getElementById('districtGrid');
    const noResultsMessage = document.getElementById('noResultsMessage'); // (Improvement #4)

    // Data ab districts.js se aa raha hai (Improvement #3)
    // Pehle grid ko data se bharte hain
    function populateDistrictGrid() {
        if (!districtGrid) return;
        districtGrid.innerHTML = ''; // Grid ko khali karein
        districtsData.forEach(district => {
            // ================== यहाँ बदलाव किया गया है ==================
            // ज़िला के अंग्रेज़ी नाम को Capitalize करें (जैसे 'raipur' से 'Raipur')
            const englishName = district.nameEnglish
                .split(' ')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
            // ==========================================================

            const item = document.createElement('div');
            item.className = 'grid-item';
            item.dataset.district = district.nameHindi;
            item.dataset.districtEn = district.nameEnglish;

            // HTML स्ट्रक्चर को अंग्रेज़ी नाम के साथ अपडेट किया गया है
            item.innerHTML = `
                <div class="grid-item-image-placeholder" style="background-color: ${district.placeholderColor};">
                    <span class="placeholder-text">${englishName}</span>
                </div>
                <div class="grid-item-details">
                    <h3 class="grid-item-title">${englishName}</h3>
                    <p class="grid-item-description">${district.descriptionHindi}</p>
                    <a href="${district.link}" class="grid-item-view-btn">View</a>
                </div>
            `;
            districtGrid.appendChild(item);
        });
    }

    populateDistrictGrid(); // Page load par grid ko bharein

    let activeIndex = -1; // Keyboard navigation ke liye (Improvement #2)

    if (searchInput && searchButton && districtGrid) {
        const districts = districtsData.map(d => ({ ...d }));

        // ***performSearch फंक्शन (कोई बदलाव नहीं - यह अभी भी सटीक मैच पर ही काम करेगा)***
        function performSearch(termToMatch = searchInput.value.trim().toLowerCase()) {
            if (termToMatch === '') return;

            const exactMatch = districts.find(district =>
                district.nameHindi.toLowerCase() === termToMatch ||
                district.nameEnglish.toLowerCase() === termToMatch
            );

            if (exactMatch) {
                window.location.href = exactMatch.link;
            } else {
                console.log(`No exact match found for: "${termToMatch}"`);
            }
        }

        // Real-time search function (इसमें कोई बदलाव नहीं)
        const handleInputSearch = () => {
            const searchTerm = searchInput.value.trim().toLowerCase();
            activeIndex = -1; // Har naye input par index reset karein

            if (searchTerm === '') {
                searchResults.classList.remove('show');
                noResultsMessage.style.display = 'none';
                document.querySelectorAll('.grid-item').forEach(item => item.classList.remove('hidden'));
                return;
            }

            const filteredDistricts = districts.filter(district => 
                district.nameHindi.toLowerCase().includes(searchTerm) || 
                district.nameEnglish.toLowerCase().includes(searchTerm)
            );

            // Grid filter karna
            document.querySelectorAll('.grid-item').forEach(item => {
                const nameHindi = item.dataset.district.toLowerCase();
                const nameEnglish = item.dataset.districtEn.toLowerCase();
                const isMatch = nameHindi.includes(searchTerm) || nameEnglish.includes(searchTerm);
                item.classList.toggle('hidden', !isMatch);
            });
            
            // Grid ke liye "No Results" message (Improvement #4)
            noResultsMessage.style.display = filteredDistricts.length === 0 ? 'block' : 'none';

            // Dropdown results dikhana
            if (filteredDistricts.length > 0) {
                searchResults.innerHTML = filteredDistricts.map((district, index) => 
                    `<div class="search-result-item" data-index="${index}">${district.nameHindi}</div>`
                ).join('');
                searchResults.classList.add('show');
            } else {
                searchResults.innerHTML = '<div class="no-results">कोई जिला नहीं मिला</div>';
                searchResults.classList.add('show');
            }
        };
        
        // ***सजेशन पर क्लिक को हैंडल करने के लिए बदलाव***
        searchResults.addEventListener('click', function(event) {
            if (event.target.classList.contains('search-result-item')) {
                const selectedText = event.target.textContent;
                searchInput.value = selectedText;
                searchResults.classList.remove('show');
            }
        });


        // --- Event Listeners ---
        
        searchButton.addEventListener('click', () => {
            performSearch();
        });
        
        searchInput.addEventListener('input', debounce(handleInputSearch, 300));

        // Keyboard Navigation (Improvement #2)
        searchInput.addEventListener('keydown', (e) => {
            const items = searchResults.querySelectorAll('.search-result-item');
            if (!items.length && e.key !== 'Enter') return; 

            if (e.key === 'ArrowDown') {
                e.preventDefault();
                activeIndex = (activeIndex + 1) % items.length;
                updateActiveItem();

            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                activeIndex = (activeIndex - 1 + items.length) % items.length;
                updateActiveItem();

            } else if (e.key === 'Enter') {
                e.preventDefault();

                if (activeIndex > -1 && items[activeIndex]) {
                    const selectedText = items[activeIndex].textContent;
                    searchInput.value = selectedText;
                    searchResults.classList.remove('show');
                    activeIndex = -1; 
                } else {
                    performSearch();
                }
            }
        });

        function updateActiveItem() {
            const items = searchResults.querySelectorAll('.search-result-item');
            items.forEach((item, index) => {
                item.classList.toggle('active', index === activeIndex);
            });

            if (activeIndex > -1) {
                const activeItem = items[activeIndex];
                activeItem.scrollIntoView({ block: 'nearest' }); 
            }
        }
        
        document.addEventListener('click', (event) => {
            if (!event.target.closest('.search-container')) {
                searchResults.classList.remove('show');
            }
        });
    }

    // -------- Gallery Modal -------- (इसमें कोई बदलाव नहीं है)
    const modal = document.getElementById('imageModal');
    const galleryImages = document.querySelectorAll('.gallery-image');

    if (modal && galleryImages.length > 0) {
        const modalImage = document.getElementById('modalImage');
        const closeButton = document.querySelector('.close');

        galleryImages.forEach(img => {
            img.addEventListener('click', function () {
                modal.style.display = 'block';
                modalImage.src = this.src;
            });
        });

        if (closeButton) {
            closeButton.addEventListener('click', function() {
                modal.style.display = 'none';
            });
        }

        window.addEventListener('click', function (event) {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    }

});


// ===============================================
//      स्मूथ स्क्रॉल को ठीक करने के लिए कोड
// ===============================================
document.addEventListener('DOMContentLoaded', function() {
    const allDistrictsLink = document.getElementById('allDistrictsLink');

    if (allDistrictsLink) {
        allDistrictsLink.addEventListener('click', function(event) {
            event.preventDefault();

            const targetSection = document.getElementById('districtSection');
            const header = document.querySelector('header');

            if (targetSection && header) {
                const headerHeight = header.offsetHeight;
                const targetPosition = targetSection.offsetTop - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    }
});