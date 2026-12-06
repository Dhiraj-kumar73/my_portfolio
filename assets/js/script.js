// Start from top when opening fresh without a section hash
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}
if (!window.location.hash) {
    window.scrollTo(0, 0);
}

// Main DOM elements
const menuIcon = document.querySelector('#menu-icon');
const navbar = document.querySelector('.navbar');
const header = document.querySelector('header');
const navLinks = document.querySelectorAll('.navbar a');
const themeToggle = document.querySelector('#theme-toggle');
const scrollProgress = document.getElementById('scroll-progress');
const backToTop = document.querySelector('#back-to-top');
const sections = document.querySelectorAll('section[id]');
const body = document.body;

let particleColor = '#6366f1';

// Dark / Light mode toggle
function setTheme(isLight) {
    if (isLight) {
        body.classList.add('light-mode');
        if (themeToggle) {
            themeToggle.classList.replace('fa-moon', 'fa-sun');
        }
        particleColor = '#4f46e5';
    } else {
        body.classList.remove('light-mode');
        if (themeToggle) {
            themeToggle.classList.replace('fa-sun', 'fa-moon');
        }
        particleColor = '#6366f1';
    }
}

const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme === 'light') {
    setTheme(true);
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const isLight = body.classList.toggle('light-mode');
        setTheme(isLight);
        localStorage.setItem('portfolio-theme', isLight ? 'light' : 'dark');
    });
}

// Mobile navbar menu
if (menuIcon && navbar) {
    menuIcon.addEventListener('click', () => {
        navbar.classList.toggle('active');
        menuIcon.classList.toggle('active');
    });
}

navLinks.forEach((link) => {
    link.addEventListener('click', () => {
        if (navbar) navbar.classList.remove('active');
        if (menuIcon) menuIcon.classList.remove('active');
    });
});

// Typewriter text effect
const typingText = document.querySelector('.typing-text');
if (typingText) {
    const roles = [
        'Frontend Developer',
        'React.js Developer',
        'BCA Student (9.0+ SGPA)',
        'UI/UX Designer'
    ];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function typeLoop() {
        const currentRole = roles[roleIndex];

        if (isDeleting) {
            charIndex--;
            typingText.textContent = currentRole.substring(0, charIndex);
        } else {
            charIndex++;
            typingText.textContent = currentRole.substring(0, charIndex);
        }

        let delay = isDeleting ? 50 : 100;

        if (!isDeleting && charIndex === currentRole.length) {
            isDeleting = true;
            delay = 2000;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            delay = 500;
        }

        setTimeout(typeLoop, delay);
    }

    typeLoop();
}

// Reveal animations on scroll
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.08 });

document.querySelectorAll('[data-reveal]').forEach((el) => {
    revealObserver.observe(el);
});

// Background particles canvas
const canvas = document.getElementById('particles-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;

if (canvas && ctx) {
    let particles = [];
    let width = window.innerWidth;
    let height = window.innerHeight;
    let lastWidth = width;

    function initParticles() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        particles = [];

        for (let i = 0; i < 65; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                size: Math.random() * 2 + 1,
                vx: (Math.random() - 0.5) * 0.45,
                vy: (Math.random() - 0.5) * 0.45
            });
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = particleColor;
        ctx.globalAlpha = 0.2;

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }

        requestAnimationFrame(animateParticles);
    }

    // Only reset particles if screen width actually changes (avoids mobile URL-bar jump)
    window.addEventListener('resize', () => {
        if (window.innerWidth !== lastWidth) {
            lastWidth = window.innerWidth;
            initParticles();
        }
    }, { passive: true });

    initParticles();
    animateParticles();
}

// Smooth scroll handler using requestAnimationFrame (no layout thrashing)
let scrollTicking = false;

function updateOnScroll() {
    scrollTicking = false;

    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const totalHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progressRatio = totalHeight > 0 ? Math.min(1, Math.max(0, scrollY / totalHeight)) : 0;

    let currentSection = '';
    for (let i = 0; i < sections.length; i++) {
        const sec = sections[i];
        const secTop = sec.offsetTop - 160;
        const secHeight = sec.offsetHeight;
        if (scrollY >= secTop && scrollY < secTop + secHeight) {
            currentSection = sec.getAttribute('id');
            break;
        }
    }

    if (scrollProgress) {
        scrollProgress.style.transform = `scaleX(${progressRatio})`;
    }

    if (header) {
        header.classList.toggle('scrolled', scrollY > 30);
    }

    if (backToTop) {
        backToTop.classList.toggle('show', scrollY > 500);
    }

    navLinks.forEach((link) => {
        const href = link.getAttribute('href');
        link.classList.toggle('active', Boolean(currentSection && href === `#${currentSection}`));
    });
}

window.addEventListener('scroll', () => {
    if (!scrollTicking) {
        requestAnimationFrame(updateOnScroll);
        scrollTicking = true;
    }
}, { passive: true });

// Run once on load
updateOnScroll();

// Live Patna (IST) time in footer
function updateTime() {
    const timeText = document.getElementById('time-text');
    const timeIcon = document.getElementById('time-icon');

    if (timeText && timeIcon) {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });
        timeText.textContent = `${timeString} (Patna, India)`;

        const hour = now.getHours();
        if (hour >= 6 && hour < 18) {
            timeIcon.innerHTML = '<i class="fas fa-sun" style="color: #fbbf24;"></i>';
        } else {
            timeIcon.innerHTML = '<i class="fas fa-moon" style="color: #818cf8;"></i>';
        }
    }
}
setInterval(updateTime, 1000);
updateTime();

// Contact form submission
const contactForm = document.querySelector('.contact-form-card form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = contactForm.querySelector('button');
        const originalBtnText = btn.innerHTML;

        btn.innerHTML = 'Sending... <i class="fas fa-spinner fa-spin"></i>';
        btn.disabled = true;

        try {
            const response = await fetch(contactForm.action, {
                method: 'POST',
                body: new FormData(contactForm),
                headers: { 'Accept': 'application/json' }
            });

            if (response.ok) {
                btn.innerHTML = 'Sent! <i class="fas fa-check"></i>';
                btn.classList.add('btn-success');
                contactForm.reset();
                setTimeout(() => {
                    btn.innerHTML = originalBtnText;
                    btn.classList.remove('btn-success');
                    btn.disabled = false;
                }, 3000);
            } else {
                throw new Error('Failed to send');
            }
        } catch (err) {
            btn.innerHTML = 'Failed! <i class="fas fa-times"></i>';
            btn.classList.add('btn-error');
            setTimeout(() => {
                btn.innerHTML = originalBtnText;
                btn.classList.remove('btn-error');
                btn.disabled = false;
            }, 3000);
        }
    });
}

// Helper functions to open and close modals cleanly
function openModal(modal) {
    if (!modal) return;
    modal.classList.add('active');
    body.style.overflow = 'hidden';
}

function closeModal(modal, keepLockedIfOpen) {
    if (!modal) return;
    modal.classList.remove('active');
    if (keepLockedIfOpen && keepLockedIfOpen.classList.contains('active')) {
        return;
    }
    body.style.overflow = 'auto';
}

// Modals, filters, and stats counter
document.addEventListener('DOMContentLoaded', () => {
    const projectModal = document.querySelector('#project-modal');
    const certModal = document.querySelector('#cert-modal');
    const certificatesModal = document.querySelector('#certificates-modal');
    const resumeOptionsModal = document.querySelector('#resume-options-modal');
    const resumeModal = document.querySelector('#resume-modal');
    const galleryModal = document.querySelector('#gallery-modal');
    const memoriesModal = document.querySelector('#memories-modal');
    const allServicesModal = document.querySelector('#all-services-modal');

    // Project Details Modal
    if (projectModal) {
        const modalLive = projectModal.querySelector('#modal-live');
        const modalGithub = projectModal.querySelector('#modal-github');

        document.querySelectorAll('.view-details').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const box = btn.closest('.project-box');
                if (!box) return;

                projectModal.querySelector('#modal-title').textContent = box.dataset.title || '';
                projectModal.querySelector('#modal-description').textContent = box.dataset.description || '';

                const modalImg = projectModal.querySelector('#modal-image');
                modalImg.src = box.dataset.img || '';
                modalImg.style.objectPosition = (box.dataset.img && box.dataset.img.includes('about.png'))
                    ? '50% 12%'
                    : 'center top';

                const liveLink = box.dataset.live;
                const githubLink = box.dataset.github;

                if (liveLink && liveLink !== '#') {
                    modalLive.href = liveLink;
                    modalLive.innerHTML = 'Live Demo <i class="fas fa-external-link-alt"></i>';
                    modalLive.style.pointerEvents = 'auto';
                    modalLive.style.opacity = '1';

                    if (liveLink.startsWith('#')) {
                        modalLive.removeAttribute('target');
                        modalLive.removeAttribute('rel');
                    } else {
                        modalLive.target = '_blank';
                        modalLive.rel = 'noopener noreferrer';
                    }
                } else {
                    modalLive.href = '#';
                    modalLive.innerHTML = 'In Progress <i class="fas fa-clock"></i>';
                    modalLive.style.pointerEvents = 'none';
                    modalLive.style.opacity = '0.65';
                }

                modalGithub.href = githubLink || 'https://github.com/Dhiraj-kumar73';
                modalGithub.target = '_blank';
                modalGithub.rel = 'noopener noreferrer';

                const tags = projectModal.querySelector('#modal-tags');
                tags.innerHTML = '';
                (box.dataset.tech || '').split(',').forEach((tech) => {
                    if (tech.trim()) {
                        const span = document.createElement('span');
                        span.textContent = tech.trim();
                        tags.appendChild(span);
                    }
                });

                openModal(projectModal);
            });
        });

        modalLive.addEventListener('click', () => {
            if (modalLive.getAttribute('href').startsWith('#')) {
                closeModal(projectModal);
            }
        });

        const closeBtn = projectModal.querySelector('.close-modal');
        if (closeBtn) closeBtn.onclick = () => closeModal(projectModal);
    }

    // Certificate Preview Lightbox
    if (certModal) {
        document.querySelectorAll('.cert-card').forEach((card) => {
            card.addEventListener('click', () => {
                certModal.querySelector('#modal-cert-img').src = card.querySelector('img').src;
                certModal.querySelector('#modal-cert-title').textContent = card.querySelector('h3').textContent;
                certModal.querySelector('#modal-cert-desc').textContent = card.querySelector('p').textContent;

                const pdfLink = card.dataset.pdf;
                const certActions = certModal.querySelector('#modal-cert-actions');
                const certPdfLink = certModal.querySelector('#modal-cert-pdf-link');

                if (pdfLink && certActions && certPdfLink) {
                    certPdfLink.href = pdfLink;
                    certActions.style.display = 'block';
                } else if (certActions) {
                    certActions.style.display = 'none';
                }

                openModal(certModal);
            });
        });

        const closeBtn = certModal.querySelector('.close-modal');
        if (closeBtn) closeBtn.onclick = () => closeModal(certModal, certificatesModal);
    }

    // Certificates Archive Modal & Filter
    if (certificatesModal) {
        const viewAllCertsBtn = document.querySelector('#view-all-certs-btn');
        if (viewAllCertsBtn) {
            viewAllCertsBtn.onclick = () => openModal(certificatesModal);
        }

        const closeBtn = certificatesModal.querySelector('.close-modal');
        if (closeBtn) closeBtn.onclick = () => closeModal(certificatesModal);
    }

    const certFilterBtns = document.querySelectorAll('.cert-filters .filter-btn');
    const certCards = document.querySelectorAll('.cert-card');
    certFilterBtns.forEach((btn) => {
        btn.onclick = () => {
            certFilterBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.dataset.filter;
            certCards.forEach((card) => {
                if (filterValue === 'all' || card.dataset.category === filterValue) {
                    card.classList.remove('hide');
                } else {
                    card.classList.add('hide');
                }
            });
        };
    });

    // Resume Options & Interactive Resume Modal
    const resumeBtn = document.querySelector('#resume-btn');
    const openInteractiveResumeBtn = document.querySelector('#open-interactive-resume-btn');

    if (resumeOptionsModal && resumeBtn) {
        resumeBtn.onclick = (e) => {
            e.preventDefault();
            openModal(resumeOptionsModal);
        };

        const closeBtn = resumeOptionsModal.querySelector('.close-modal');
        if (closeBtn) closeBtn.onclick = () => closeModal(resumeOptionsModal);

        resumeOptionsModal.querySelectorAll('.opt-view-pdf, .opt-download-pdf').forEach((link) => {
            link.addEventListener('click', () => {
                setTimeout(() => closeModal(resumeOptionsModal), 300);
            });
        });

        if (openInteractiveResumeBtn && resumeModal) {
            openInteractiveResumeBtn.onclick = (e) => {
                e.preventDefault();
                resumeOptionsModal.classList.remove('active');
                openModal(resumeModal);
            };
        }
    }

    if (resumeModal) {
        const closeBtn = resumeModal.querySelector('.close-modal');
        if (closeBtn) closeBtn.onclick = () => closeModal(resumeModal);

        // Close resume modal if user clicks "View My Portfolio" (#home)
        resumeModal.querySelectorAll('a[href^="#"]').forEach((link) => {
            link.addEventListener('click', () => closeModal(resumeModal));
        });
    }

    // Gallery Lightbox
    if (galleryModal) {
        document.querySelectorAll('.gallery-item').forEach((item) => {
            item.addEventListener('click', () => {
                const img = item.querySelector('img');
                const tag = item.querySelector('.gallery-tag') || item.querySelector('.gallery-card-badge');
                const title = item.querySelector('h4');
                const desc = item.querySelector('p');

                if (img) galleryModal.querySelector('#modal-gallery-img').src = img.src;
                if (tag) galleryModal.querySelector('#modal-gallery-tag').textContent = tag.textContent.trim();
                if (title) galleryModal.querySelector('#modal-gallery-title').textContent = title.textContent.trim();
                if (desc) galleryModal.querySelector('#modal-gallery-desc').textContent = desc.textContent.trim();

                openModal(galleryModal);
            });
        });

        const closeBtn = galleryModal.querySelector('.close-modal');
        if (closeBtn) closeBtn.onclick = () => closeModal(galleryModal, memoriesModal);
    }

    // Memories Archive Modal & Filter
    if (memoriesModal) {
        document.querySelectorAll('a[href="#memories"], a[href="#memories-modal"]').forEach((btn) => {
            btn.onclick = (e) => {
                e.preventDefault();
                openModal(memoriesModal);
            };
        });

        const closeBtn = memoriesModal.querySelector('.close-modal');
        if (closeBtn) closeBtn.onclick = () => closeModal(memoriesModal);

        const memFilterBtns = memoriesModal.querySelectorAll('.memories-filters .filter-btn');
        const galleryItems = memoriesModal.querySelectorAll('.gallery-container .gallery-item');

        memFilterBtns.forEach((btn) => {
            btn.onclick = () => {
                memFilterBtns.forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');

                const filterValue = btn.dataset.filter;
                galleryItems.forEach((item) => {
                    if (filterValue === 'all' || item.dataset.category === filterValue) {
                        item.style.display = '';
                    } else {
                        item.style.display = 'none';
                    }
                });
            };
        });
    }

    // All Services Modal
    if (allServicesModal) {
        const viewAllServicesBtn = document.querySelector('#view-all-services-btn');
        if (viewAllServicesBtn) {
            viewAllServicesBtn.onclick = () => openModal(allServicesModal);
        }

        const closeBtn = allServicesModal.querySelector('.close-modal');
        if (closeBtn) closeBtn.onclick = () => closeModal(allServicesModal);

        allServicesModal.querySelectorAll('.modal-service-cta').forEach((btn) => {
            btn.onclick = () => closeModal(allServicesModal);
        });
    }

    // Close modal when clicking outside the content box
    window.addEventListener('click', (e) => {
        if (e.target === projectModal) closeModal(projectModal);
        if (e.target === certModal) closeModal(certModal, certificatesModal);
        if (e.target === resumeOptionsModal) closeModal(resumeOptionsModal);
        if (e.target === resumeModal) closeModal(resumeModal);
        if (e.target === galleryModal) closeModal(galleryModal, memoriesModal);
        if (e.target === memoriesModal) closeModal(memoriesModal);
        if (e.target === certificatesModal) closeModal(certificatesModal);
        if (e.target === allServicesModal) closeModal(allServicesModal);
    });

    // Stats counter animation
    initStatsCounters();
});

// Service card flip (hover on desktop, tap on mobile)
document.querySelectorAll('.service-flip-card').forEach((card) => {
    const inner = card.querySelector('.service-card-inner');
    if (!inner) return;

    card.addEventListener('mouseenter', () => inner.classList.add('flipped'));
    card.addEventListener('mouseleave', () => inner.classList.remove('flipped'));
    card.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn')) return;
        if (window.matchMedia('(pointer: coarse)').matches) {
            inner.classList.toggle('flipped');
        }
    });
});

// Animated counters in Quick Stats section
function initStatsCounters() {
    const statsSection = document.querySelector('.quick-stats-section');
    if (!statsSection) return;

    let started = false;
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting && !started) {
                started = true;
                document.querySelectorAll('.stat-info .counter').forEach((counter) => {
                    const target = parseFloat(counter.getAttribute('data-target'));
                    const isDecimal = target % 1 !== 0;
                    const steps = 40;
                    const stepTime = 30;
                    let current = 0;
                    const increment = target / steps;

                    const timer = setInterval(() => {
                        current += increment;
                        if (current >= target) {
                            counter.textContent = isDecimal ? target.toFixed(2) : Math.round(target);
                            clearInterval(timer);
                        } else {
                            counter.textContent = isDecimal ? current.toFixed(2) : Math.floor(current);
                        }
                    }, stepTime);
                });
                statsObserver.unobserve(statsSection);
            }
        });
    }, { threshold: 0.2 });

    statsObserver.observe(statsSection);
}
