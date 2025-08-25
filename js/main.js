document.addEventListener('DOMContentLoaded', function() {
    
    const mainContent = document.getElementById('main-content');
    const navLinks = document.querySelectorAll('.nav-link');
    const mobileMenu = document.getElementById('mobile-menu');

    // --- Page Loading Logic ---
    async function loadPage(page) {
        mainContent.innerHTML = '<p class="text-center p-20 gold-text">Loading...</p>';
        try {
            const response = await fetch(`pages/${page}.html`);
            if (!response.ok) throw new Error('Page not found');
            const content = await response.text();
            mainContent.innerHTML = content;
            mainContent.classList.add('fade-in');
            
            initializePageScripts(page);
            history.pushState(null, '', `#${page}`);

            setTimeout(() => mainContent.classList.remove('fade-in'), 800);

        } catch (error) {
            mainContent.innerHTML = `<p class="text-center p-20 text-red-500">Error: Could not load page. ${error.message}</p>`;
        }
    }

    // --- Initialize Scripts for Dynamically Loaded Content ---
    function initializePageScripts(page) {
        if (page === 'contact') {
            setupContactForm();
        }
        if (page === 'work') {
            setupVideoAutoplay(); 
            setupGalleryModal();
        }
        
        const contentNavLinks = mainContent.querySelectorAll('.nav-link');
        contentNavLinks.forEach(link => {
            link.addEventListener('click', handleNavClick);
        });
    }

    // --- Navigation Click Handler ---
    function handleNavClick(e) {
        e.preventDefault();
        const page = this.dataset.page;
        if (page) {
            loadPage(page);
            mobileMenu.classList.add('hidden');
        }
    }

    navLinks.forEach(link => link.addEventListener('click', handleNavClick));

    window.addEventListener('popstate', () => {
        const hash = window.location.hash.substring(1) || 'home';
        loadPage(hash);
    });

    const initialPage = window.location.hash.substring(1) || 'home';
    loadPage(initialPage);

    document.getElementById('mobile-menu-button').addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });

    document.getElementById('current-year').textContent = new Date().getFullYear();

    // --- Contact Form Logic ---
    function setupContactForm() {
        const contactForm = document.getElementById('contact-form');
        if (contactForm) {
            contactForm.addEventListener('submit', function(e) {
                e.preventDefault();
                // Form submission logic here
            });
        }
    }

    // --- Video Autoplay on Scroll Logic (for tiles) ---
    function setupVideoAutoplay() {
        const videos = document.querySelectorAll('.gallery-video-tile');
        if (videos.length === 0) return;

        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.5
        };

        const videoObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.play().catch(() => {});
                } else {
                    entry.target.pause();
                }
            });
        }, observerOptions);

        videos.forEach(video => videoObserver.observe(video));
    }

    // --- Gallery Modal (Lightbox) Logic ---
    function setupGalleryModal() {
        const modal = document.getElementById('gallery-modal');
        const modalImage = document.getElementById('modal-image');
        const modalVideo = document.getElementById('modal-video');
        const modalCaptionDiv = document.getElementById('modal-caption');
        const modalCloseButton = document.getElementById('modal-close-button');
        const galleryItems = document.querySelectorAll('.gallery-item');

        if (!modal || galleryItems.length === 0) return;

        function openModal(item) {
            const imageUrl = item.dataset.image;
            const videoUrl = item.dataset.video;
            const title = item.dataset.title;
            const caption = item.dataset.caption;
            
            modalCaptionDiv.querySelector('h3').textContent = title;
            modalCaptionDiv.querySelector('p').textContent = caption;

            if (videoUrl) {
                modalImage.classList.add('hidden');
                modalVideo.classList.remove('hidden');
                modalVideo.src = videoUrl;
                modalVideo.play();
            } else if (imageUrl) {
                modalVideo.classList.add('hidden');
                modalImage.classList.remove('hidden');
                modalImage.src = imageUrl;
            }
            
            modal.classList.remove('hidden');
            setTimeout(() => modal.classList.add('flex'), 10);
        }

        function closeModal() {
            modalVideo.pause(); // Stop video when closing
            modal.classList.remove('flex');
            setTimeout(() => {
                modal.classList.add('hidden');
                modalImage.src = "";
                modalVideo.src = "";
            }, 300);
        }

        galleryItems.forEach(item => {
            item.addEventListener('click', function(e) {
                e.preventDefault();
                openModal(this);
            });
        });

        modalCloseButton.addEventListener('click', closeModal);
        modal.addEventListener('click', e => (e.target === modal) && closeModal());
        document.addEventListener('keydown', e => (e.key === 'Escape' && !modal.classList.contains('hidden')) && closeModal());
    }
});
