document.addEventListener('DOMContentLoaded', function () {
    initMobileMenu();
    initSliders();
    initCounters();
    initSocialMediaCleanup();
    initStickyHeader();
});

//1. Mobile Dropdown Menu
function initMobileMenu() {
    const menuToggles = document.querySelectorAll('.menu-toggle');
    const breakpoint = 991;

    function isMobile() {
        return window.innerWidth < breakpoint;
    }

    function closeSiblings(currentToggle) {
        const parentUl = currentToggle.closest('ul');
        parentUl.querySelectorAll('.menu-toggle').forEach(toggle => {
            if (toggle !== currentToggle) {
                const siblingLi = toggle.closest('li');
                const subMenu = siblingLi.querySelector('ul.sub-menu');
                if (subMenu) {
                    subMenu.style.display = 'none';
                    toggle.textContent = '+';
                    toggle.setAttribute('aria-expanded', 'false');
                }
            }
        });
    }

    function initMenuToggles() {
        menuToggles.forEach(toggle => {
            toggle.addEventListener('click', function (e) {
                if (!isMobile()) return;
                e.preventDefault();
                e.stopPropagation();

                const parentLi = this.closest('li');
                const subMenu = parentLi.querySelector('ul.sub-menu');

                if (subMenu) {
                    const isOpen = subMenu.style.display === 'block';
                    if (isOpen) {
                        subMenu.style.display = 'none';
                        this.textContent = '+';
                        this.setAttribute('aria-expanded', 'false');
                    } else {
                        closeSiblings(this);
                        subMenu.style.display = 'block';
                        this.textContent = '-';
                        this.setAttribute('aria-expanded', 'true');
                    }
                }
            });
        });
    }

    if (isMobile()) {
        initMenuToggles();

        document.addEventListener('click', function (e) {
            if (!e.target.closest('.has-children')) {
                menuToggles.forEach(toggle => {
                    const parentLi = toggle.closest('li');
                    const subMenu = parentLi.querySelector('ul.sub-menu');
                    if (subMenu && subMenu.style.display === 'block') {
                        subMenu.style.display = 'none';
                        toggle.textContent = '+';
                        toggle.setAttribute('aria-expanded', 'false');
                    }
                });
            }
        });
    }

    window.addEventListener('resize', function () {
        if (!isMobile()) {
            menuToggles.forEach(toggle => {
                toggle.textContent = '+';
                toggle.setAttribute('aria-expanded', 'false');
            });
        }
    });
}

//2. Social Media Cleanup
function initSocialMediaCleanup() {
    document.querySelectorAll('.social_media a').forEach(anchor => {
        const href = anchor.getAttribute('href');
        if (!href || href.trim() === '' || href === '#') {
            const parentLi = anchor.closest('li');
            if (parentLi) parentLi.remove();
        }
    });
}

//3. Sticky Header
function initStickyHeader() {
    window.addEventListener('scroll', () => {
        const height = 150;
        const masthead = document.querySelector('#masthead');
        if (masthead) {
            masthead.classList.toggle('sticky', window.scrollY >= height);
        }
    });
}

//4. Fun Fact / Counter
function initCounters() {
    document.querySelectorAll(".counter").forEach(counter => {
        counter.innerText = "0";
        const target = +counter.getAttribute("data-target");
        const increment = target / 200;

        const updateCounter = () => {
            const count = +counter.innerText;
            if (count < target) {
                counter.innerText = `${Math.ceil(count + increment)}`;
                setTimeout(updateCounter, 1);
            } else {
                counter.innerText = target;
            }
        };

        updateCounter();
    });
}

//5. Multi Slider
function initSliders() {
    const sliders = document.querySelectorAll('.slider-container');

    sliders.forEach(slider => {
        const sliderId = slider.getAttribute('data-id');
        const defaultItems = parseInt(slider.getAttribute('data-items'));
        const wrapper = slider.querySelector('.slider-wrapper');
        const slides = Array.from(wrapper.children);
        const prevBtn = slider.querySelector('.slider-button-prev');
        const nextBtn = slider.querySelector('.slider-button-next');
        const pagination = slider.querySelector('.slider-pagination');

        let visibleSlides = 1;
        let slideWidth = 100;
        let currentIndex = 0;
        let totalSlides = 0;
        let autoplayInterval;
        let isDragging = false;
        let startX = 0;

        function getVisibleCount() {
            const w = window.innerWidth;
            if (sliderId === '2') return w > 767 ? 2 : 1;
            if (sliderId === '3') return w > 991 ? 3 : w > 767 ? 2 : 1;
            if (sliderId === '7') return w > 991 ? 6 : w > 767 ? 3 : 2;
            if (w >= 1200) return Math.min(defaultItems, 6);
            if (w >= 992) return Math.min(4, defaultItems);
            if (w >= 768) return Math.min(3, defaultItems);
            if (w >= 576) return Math.min(2, defaultItems);
            return 1;
        }

        function cloneSlides() {
            const before = slides.slice(-visibleSlides).map(el => el.cloneNode(true));
            const after = slides.slice(0, visibleSlides).map(el => el.cloneNode(true));
            wrapper.innerHTML = '';
            before.forEach(cl => wrapper.appendChild(cl));
            slides.forEach(sl => wrapper.appendChild(sl.cloneNode(true)));
            after.forEach(cl => wrapper.appendChild(cl));
            totalSlides = wrapper.children.length;
        }

        function setSlideStyles() {
            slideWidth = 100 / visibleSlides;
            wrapper.querySelectorAll('.slider-slide').forEach(sl => {
                sl.style.width = `${slideWidth}%`;
            });
        }

        function updateSlider(noTransition = false) {
            const offset = (currentIndex + visibleSlides) * slideWidth;
            wrapper.style.transition = noTransition ? 'none' : 'transform 0.5s ease';
            wrapper.style.transform = `translateX(-${offset}%)`;
            updateDots();
        }

        function nextSlide() {
            currentIndex++;
            updateSlider();
            if (currentIndex >= slides.length) {
                setTimeout(() => {
                    currentIndex = 0;
                    updateSlider(true);
                }, 500);
            }
        }

        function prevSlide() {
            currentIndex--;
            updateSlider();
            if (currentIndex < 0) {
                setTimeout(() => {
                    currentIndex = slides.length - 1;
                    updateSlider(true);
                }, 500);
            }
        }

        function createDots() {
            if (!pagination) return;
            pagination.innerHTML = '';
            for (let i = 0; i < slides.length; i++) {
                const dot = document.createElement('span');
                dot.classList.add('slider-dot');
                if (i === 0) dot.classList.add('active');
                dot.addEventListener('click', () => {
                    currentIndex = i;
                    updateSlider();
                });
                pagination.appendChild(dot);
            }
        }

        function updateDots() {
            if (!pagination) return;
            const dots = pagination.querySelectorAll('.slider-dot');
            dots.forEach(dot => dot.classList.remove('active'));
            if (dots[currentIndex]) dots[currentIndex].classList.add('active');
        }

        function handleTouchStart(e) {
            isDragging = true;
            startX = e.touches[0].clientX;
        }

        function handleTouchMove(e) {
            if (!isDragging) return;
            const dx = e.touches[0].clientX - startX;
            if (dx > 50) {
                prevSlide();
                isDragging = false;
            } else if (dx < -50) {
                nextSlide();
                isDragging = false;
            }
        }

        function handleTouchEnd() {
            isDragging = false;
        }

        function autoplay() {
            autoplayInterval = setInterval(() => {
                nextSlide();
            }, 3000);
        }

        function init() {
            visibleSlides = getVisibleCount();
            cloneSlides();
            setSlideStyles();
            currentIndex = 0;
            updateSlider(true);
            createDots();
        }

        prevBtn?.addEventListener('click', prevSlide);
        nextBtn?.addEventListener('click', nextSlide);
        wrapper.addEventListener('touchstart', handleTouchStart);
        wrapper.addEventListener('touchmove', handleTouchMove);
        wrapper.addEventListener('touchend', handleTouchEnd);
        window.addEventListener('resize', init);

        init();
        autoplay();
    });
}
