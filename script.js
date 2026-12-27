/* ==========================================================================
   Portfolio Website — Main Script
   GSAP Animations · Interactions · UI Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ---------------------------------------------------------------------------
  // 0. GLOBAL HELPERS & FEATURE DETECTION
  // ---------------------------------------------------------------------------

  const isTouchDevice =
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia('(pointer: coarse)').matches;

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  /** Safely query a single element */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  /** Safely query all elements */
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /** Throttle helper */
  const throttle = (fn, ms = 16) => {
    let last = 0;
    return (...args) => {
      const now = performance.now();
      if (now - last >= ms) {
        last = now;
        fn(...args);
      }
    };
  };

  /** Debounce helper */
  const debounce = (fn, ms = 100) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), ms);
    };
  };

  /** Linear interpolation */
  const lerp = (a, b, t) => a + (b - a) * t;

  /** Clamp */
  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

  const hasGsap = typeof gsap !== 'undefined';
  const hasScrollTrigger = typeof ScrollTrigger !== 'undefined';

  // Register GSAP plugins when available
  if (hasGsap && hasScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
    gsap.defaults({ ease: 'power3.out', duration: 0.8 });
  }

  // Store mouse position globally
  const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

  window.addEventListener(
    'mousemove',
    throttle((e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, 8)
  );

  // ---------------------------------------------------------------------------
  // 1. PAGE LOADER
  // ---------------------------------------------------------------------------

  const initLoader = () => {
    const loader = $('#page-loader');
    if (!loader) return Promise.resolve();

    const letters = $$('.loader-letter[data-index]', loader).sort(
      (a, b) => +a.dataset.index - +b.dataset.index
    );
    const barFill = $('#loader-bar-fill', loader);
    const loaderText = $('.loader-text', loader);

    // Prevent scroll while loading
    document.body.style.overflow = 'hidden';

    return new Promise((resolve) => {
      if (prefersReducedMotion || !hasGsap) {
        loader.remove();
        document.body.style.overflow = '';
        resolve();
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          // Slide loader up
          gsap.to(loader, {
            yPercent: -100,
            duration: 0.8,
            ease: 'power4.inOut',
            onComplete: () => {
              loader.remove();
              document.body.style.overflow = '';
              resolve();
            },
          });
        },
      });

      // Animate letters in
      tl.fromTo(
        letters,
        { opacity: 0, y: 30, rotateX: -90 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: 'back.out(1.7)',
        }
      );

      // Fill progress bar
      if (barFill) {
        tl.fromTo(
          barFill,
          { scaleX: 0 },
          { scaleX: 1, duration: 1.6, ease: 'power2.inOut', transformOrigin: 'left center' },
          '-=0.3'
        );
      }

      // Loader text pulse
      if (loaderText) {
        tl.fromTo(
          loaderText,
          { opacity: 0 },
          { opacity: 1, duration: 0.4 },
          '-=1.6'
        );
        tl.to(loaderText, { opacity: 0.4, duration: 0.3, yoyo: true, repeat: 3 }, '-=1.2');
      }

      // Brief pause at end so the user sees 100%
      tl.to({}, { duration: 0.3 });
    });
  };

  // ---------------------------------------------------------------------------
  // 2. CUSTOM CURSOR
  // ---------------------------------------------------------------------------

  const initCursor = () => {
    if (isTouchDevice || !hasGsap) return;

    const dot = $('#cursor-dot');
    const ring = $('#cursor-ring');
    if (!dot || !ring) return;

    // Hide default cursor
    document.body.style.cursor = 'none';

    let ringX = mouse.x;
    let ringY = mouse.y;

    // Render loop for smooth follow
    const render = () => {
      // Dot follows tightly
      gsap.set(dot, { x: mouse.x, y: mouse.y });

      // Ring follows with lerp
      ringX = lerp(ringX, mouse.x, 0.15);
      ringY = lerp(ringY, mouse.y, 0.15);
      gsap.set(ring, { x: ringX, y: ringY });

      requestAnimationFrame(render);
    };
    requestAnimationFrame(render);

    // Interactive targets expand the ring
    const interactiveTargets = 'a, button, .magnetic, input, textarea, select, .filter-btn, .project-detail-btn, .nav-link, .social-link, #back-to-top, #nav-toggle';

    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveTargets)) {
        gsap.to(ring, {
          scale: 1.8,
          borderColor: 'rgba(99, 102, 241, 0.6)',
          duration: 0.3,
          ease: 'power2.out',
        });
        gsap.to(dot, { scale: 0.5, duration: 0.3 });
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveTargets)) {
        gsap.to(ring, {
          scale: 1,
          borderColor: '',
          duration: 0.3,
          ease: 'power2.out',
        });
        gsap.to(dot, { scale: 1, duration: 0.3 });
      }
    });

    // Hide cursor when it leaves the viewport
    document.addEventListener('mouseleave', () => {
      gsap.to([dot, ring], { opacity: 0, duration: 0.2 });
    });
    document.addEventListener('mouseenter', () => {
      gsap.to([dot, ring], { opacity: 1, duration: 0.2 });
    });

    // Pressed state
    document.addEventListener('mousedown', () => {
      gsap.to(dot, { scale: 0.7, duration: 0.15 });
      gsap.to(ring, { scale: 0.8, duration: 0.15 });
    });
    document.addEventListener('mouseup', () => {
      gsap.to(dot, { scale: 1, duration: 0.15 });
      gsap.to(ring, { scale: 1, duration: 0.15 });
    });
  };

  // ---------------------------------------------------------------------------
  // 3. NAVIGATION
  // ---------------------------------------------------------------------------

  const initNavigation = () => {
    const nav = $('#main-nav');
    const toggle = $('#nav-toggle');
    const mobileNav = $('#mobile-nav');
    const navLinks = $$('.nav-link');
    const sections = $$('section[id]');

    // --- Scrolled state (opaque background) ---
    if (nav) {
      if (hasScrollTrigger) {
        ScrollTrigger.create({
          trigger: document.body,
          start: '100px top',
          onEnter: () => nav.classList.add('scrolled'),
          onLeaveBack: () => nav.classList.remove('scrolled'),
        });
      } else {
        window.addEventListener(
          'scroll',
          throttle(() => {
            nav.classList.toggle('scrolled', window.scrollY > 100);
          }, 50)
        );
      }
    }

    // --- Mobile menu toggle ---
    if (toggle && mobileNav) {
      let mobileOpen = false;

      const openMobile = () => {
        mobileOpen = true;
        mobileNav.classList.add('active');
        mobileNav.setAttribute('aria-hidden', 'false');
        toggle.classList.add('active');
        toggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
      };

      const closeMobile = () => {
        mobileOpen = false;
        mobileNav.classList.remove('active');
        mobileNav.setAttribute('aria-hidden', 'true');
        toggle.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      };

      toggle.addEventListener('click', () => {
        mobileOpen ? closeMobile() : openMobile();
      });

      $$('.mobile-nav-link', mobileNav).forEach((link) => {
        link.addEventListener('click', closeMobile);
      });
    }

    // --- Smooth scroll for nav links ---
    navLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        e.preventDefault();

        const target = $(href);
        if (!target) return;

        const navHeight = nav ? nav.offsetHeight : 0;

        if (hasGsap && !prefersReducedMotion) {
          gsap.to(window, {
            scrollTo: { y: target, offsetY: navHeight + 20 },
            duration: 1,
            ease: 'power3.inOut',
          });
        } else {
          target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      });
    });

    // --- Active link tracking ---
    if (sections.length && navLinks.length && hasScrollTrigger) {
      sections.forEach((section) => {
        ScrollTrigger.create({
          trigger: section,
          start: 'top 40%',
          end: 'bottom 40%',
          onToggle: (self) => {
            if (self.isActive) {
              navLinks.forEach((l) => l.classList.remove('active'));
              const id = section.getAttribute('id');
              navLinks.forEach((l) => {
                if (l.getAttribute('href') === `#${id}`) {
                  l.classList.add('active');
                }
              });
            }
          },
        });
      });
    }
  };

  // ---------------------------------------------------------------------------
  // 4. HERO ANIMATIONS
  // ---------------------------------------------------------------------------

  const initHero = () => {
    const statNumbers = $$('.hero-stats .stat-number, .hero-stats [data-target]');

    if (!hasGsap || prefersReducedMotion) {
      animateCounters(statNumbers);
      return;
    }

    const heroTl = gsap.timeline({ delay: 0.2 });

    // --- Title words staggered reveal ---
    const titleWords = $$('.title-word');
    if (titleWords.length) {
      heroTl.fromTo(
        titleWords,
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power4.out',
        }
      );
    }

    // --- Hero badge ---
    const badge = $('.hero-badge');
    if (badge) {
      heroTl.fromTo(
        badge,
        { x: -40, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.6 },
        '-=0.5'
      );
    }

    // --- Hero description ---
    const desc = $('.hero-description');
    if (desc) {
      heroTl.fromTo(
        desc,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6 },
        '-=0.3'
      );
    }

    // --- CTA buttons ---
    const ctas = $$('.hero-cta');
    if (ctas.length) {
      heroTl.fromTo(
        ctas,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.12 },
        '-=0.2'
      );
    }

    // --- Stats counter ---
    if (statNumbers.length) {
      heroTl.add(() => animateCounters(statNumbers), '-=0.2');
    }

    // --- Scroll indicator ---
    const scrollInd = $('#scroll-indicator');
    if (scrollInd) {
      heroTl.fromTo(
        scrollInd,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.5 },
        '+=0.2'
      );

      if (hasScrollTrigger) {
        ScrollTrigger.create({
          trigger: scrollInd,
          start: 'top 85%',
          end: 'top 20%',
          onLeave: () => gsap.to(scrollInd, { opacity: 0, duration: 0.3 }),
          onEnterBack: () => gsap.to(scrollInd, { opacity: 1, duration: 0.3 }),
        });
      }

      gsap.to(scrollInd, {
        y: 8,
        duration: 1.2,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
    }
  };

  // ---------------------------------------------------------------------------
  // 4b. TYPING EFFECT
  // ---------------------------------------------------------------------------

  const initTypingEffect = () => {
    const textEl = $('#typing-text');
    if (!textEl) return;

    const strings = [
      'full stack TypeScript apps',
      'Redis queues and pub/sub systems',
      'Next.js and Turborepo monorepos',
      'LangGraph and LLM workflows',
      'machine learning pipelines',
    ];

    if (prefersReducedMotion) {
      textEl.textContent = strings[0];
      return;
    }

    let stringIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    const type = () => {
      const current = strings[stringIndex];

      if (isDeleting) {
        charIndex--;
        textEl.textContent = current.substring(0, charIndex);
      } else {
        charIndex++;
        textEl.textContent = current.substring(0, charIndex);
      }

      let delay = isDeleting ? 40 : 75;

      if (!isDeleting && charIndex === current.length) {
        delay = 1800;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        stringIndex = (stringIndex + 1) % strings.length;
        delay = 350;
      }

      setTimeout(type, delay);
    };

    setTimeout(type, 800);
  };

  // ---------------------------------------------------------------------------
  // 5. MAGNETIC BUTTONS
  // ---------------------------------------------------------------------------

  const initMagneticButtons = () => {
    if (isTouchDevice || prefersReducedMotion || !hasGsap) return;

    const magnetics = $$('.magnetic');
    const MAX_MOVE = 12; // px

    magnetics.forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        const dx = (e.clientX - cx) / (rect.width / 2);
        const dy = (e.clientY - cy) / (rect.height / 2);

        gsap.to(el, {
          x: dx * MAX_MOVE,
          y: dy * MAX_MOVE,
          duration: 0.3,
          ease: 'power2.out',
        });
      });

      el.addEventListener('mouseleave', () => {
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: 0.6,
          ease: 'elastic.out(1, 0.4)',
        });
      });
    });
  };

  // ---------------------------------------------------------------------------
  // 6. SECTION REVEAL ANIMATIONS
  // ---------------------------------------------------------------------------

  const initSectionReveals = () => {
    if (prefersReducedMotion || !hasGsap || !hasScrollTrigger) {
      $$('.reveal-text, .reveal-element').forEach((el) => el.classList.add('revealed'));
      return;
    }

    // --- Reveal text (clip from bottom) ---
    $$('.reveal-text').forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: 'inset(100% 0% 0% 0%)', y: 30, opacity: 0 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power4.out',
          clearProps: 'clipPath,transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    // --- Reveal elements (fade + translate) ---
    $$('.reveal-element').forEach((el) => {
      gsap.fromTo(
        el,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    // --- Section lines ---
    $$('.section-line').forEach((el) => {
      gsap.fromTo(
        el,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1,
          transformOrigin: 'left center',
          ease: 'power3.inOut',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    // --- Section tags ---
    $$('.section-tag').forEach((el) => {
      gsap.fromTo(
        el,
        { x: -30, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.6,
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        }
      );
    });
  };

  // ---------------------------------------------------------------------------
  // 7. ABOUT SECTION
  // ---------------------------------------------------------------------------

  const initAbout = () => {
    if (!hasGsap || !hasScrollTrigger || prefersReducedMotion) return;
    // --- Image parallax ---
    const imageCard = $('.about-image-card');
    if (imageCard) {
      gsap.to(imageCard, {
        y: -40,
        ease: 'none',
        scrollTrigger: {
          trigger: imageCard,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }

    // --- About content staggered reveal ---
    const aboutContent = $('.about-content');
    if (aboutContent) {
      const children = [...aboutContent.children];
      if (children.length) {
        gsap.fromTo(
          children,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: aboutContent,
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          }
        );
      }
    }

    // --- Detail items ---
    const detailItems = $$('.about-details .detail-item');
    if (detailItems.length) {
      gsap.fromTo(
        detailItems,
        { y: 25, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.1,
          scrollTrigger: {
            trigger: detailItems[0],
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    }

    // --- Social links ---
    const socialLinks = $$('.social-link');
    if (socialLinks.length) {
      gsap.fromTo(
        socialLinks,
        { scale: 0, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.4,
          stagger: 0.08,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: socialLinks[0],
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        }
      );
    }
  };

  // ---------------------------------------------------------------------------
  // 8. SKILLS SECTION
  // ---------------------------------------------------------------------------

  const initSkills = () => {
    const categories = $$('.skill-category');
    if (!hasGsap || !hasScrollTrigger || prefersReducedMotion) return;

    // --- Staggered reveal ---
    if (categories.length) {
      gsap.fromTo(
        categories,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: categories[0],
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );

      // --- Skill tags pop-in per category ---
      categories.forEach((cat) => {
        const tags = $$('.skill-tag', cat);
        if (tags.length) {
          gsap.fromTo(
            tags,
            { scale: 0, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.35,
              stagger: 0.05,
              ease: 'back.out(2)',
              scrollTrigger: {
                trigger: cat,
                start: 'top 80%',
                toggleActions: 'play none none none',
              },
            }
          );
        }
      });

      // --- Hover tilt on skill cards ---
      if (!isTouchDevice && !prefersReducedMotion) {
        categories.forEach((card) => {
          card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;

            gsap.to(card, {
              rotateY: x * 8,
              rotateX: -y * 8,
              transformPerspective: 600,
              duration: 0.3,
              ease: 'power2.out',
            });
          });

          card.addEventListener('mouseleave', () => {
            gsap.to(card, {
              rotateY: 0,
              rotateX: 0,
              duration: 0.5,
              ease: 'power3.out',
            });
          });
        });
      }
    }
  };

  // ---------------------------------------------------------------------------
  // 9. PROJECTS SECTION
  // ---------------------------------------------------------------------------

  /** Project data for modal */
  const projectData = {
    canvas: {
      title: 'Collaborative Drawing Monorepo',
      tags: ['Monorepo', 'Full Stack', 'WebSockets'],
      description:
        'Turborepo TypeScript monorepo separating the Next.js frontend, Express authentication and room REST service, WebSocket real time server, and shared Prisma PostgreSQL database packages.',
      tech: ['Next.js', 'Turborepo', 'pnpm Workspaces', 'Express', 'WebSockets', 'Prisma', 'PostgreSQL', 'Zod'],
      features: [
        'Shared @repo/common Zod validation schemas and @repo/backend-common JWT config across services',
        'Express HTTP backend on port 3001 handling signup, signin, room creation, and chat history lookups',
        'WebSocket server on port 8080 authenticating clients via JWT and broadcasting join, leave, and room events',
        'PostgreSQL schema managed through Prisma with User, Room, and Chat models',
      ],
      github: null,
      note: 'Private repository. Architecture overview shown for engineering review.',
    },
    bermo: {
      title: 'Bermo Library Management System',
      tags: ['Full Stack', 'Django', 'Live App'],
      description:
        'Production library operations platform built with Django 5.2, PostgreSQL on Neon, WhiteNoise, and private Vercel Blob storage across separate student and owner portals.',
      tech: ['Python', 'Django 5.2', 'PostgreSQL', 'Neon', 'Vercel Blob', 'WhiteNoise', 'WSGI'],
      features: [
        'Role separated authentication across student self service portals and owner management workflows',
        'Atomic seat allocation, overlap validation, and manual installment billing tied to study plans',
        'Private Vercel Blob storage for student photos and Aadhaar documents proxied through Django authorization checks',
        'Production deployment on Vercel with WhiteNoise static delivery and automated Neon Postgres migrations',
      ],
      github: null,
      demo: 'https://library-management-system-two-sable.vercel.app',
      demoLabel: 'Open Live App',
      note: 'Private repository. Live application and architecture summary available.',
    },
    employee: {
      title: 'Employee Directory',
      tags: ['Full Stack', 'REST API'],
      description:
        'CRUD application for managing employee records with a Django REST Framework backend and a React plus Material UI frontend.',
      tech: ['React', 'Material UI', 'Axios', 'Vite', 'Django REST Framework', 'SQLite'],
      features: [
        'RESTful endpoints exposed through Django REST Framework ModelViewSet and DefaultRouter',
        'Automatic age computation from date of birth inside the Django Employee model',
        'Material UI table views and dialog workflows for creating, updating, and deleting records',
        'Django Admin integration for administrative inspection',
      ],
      github: 'https://github.com/umeshrai01/Employee-directory',
    },
    appbuilder: {
      title: 'AI App Builder',
      tags: ['AI Agents', 'LangGraph'],
      description:
        'Multi agent code generator orchestrated with LangGraph and Groq that translates a prompt into structured HTML, CSS, and JavaScript files.',
      tech: ['Python', 'LangGraph', 'LangChain Core', 'Groq', 'Pydantic'],
      features: [
        'Planner node generating structured Plan output for tech stack, features, and target files',
        'Architect node decomposing the plan into ordered ImplementationTask steps with dependencies',
        'Coder ReAct agent writing files through path checked file tools inside generated_project/',
        'Strict Pydantic schema validation across every graph transition',
      ],
      github: 'https://github.com/umeshrai01/ai-app-builder',
    },
    tripper: {
      title: 'Smart Travel Planner',
      tags: ['LangGraph', 'Tool Calling'],
      description:
        'Stateful travel itinerary planner combining Gemini 2.5 Pro, Tavily web search tools, OpenWeatherMap real time weather checks, and Streamlit.',
      tech: ['Python', 'LangGraph', 'Gemini 2.5 Pro', 'Tavily Search', 'OpenWeatherMap', 'Streamlit', 'Pydantic'],
      features: [
        'Conditional tool routing between attraction, restaurant, and transport search nodes',
        'Live weather lookup node informing packing and activity recommendations',
        'Finalizer chain producing validated Pydantic JSON for structured day by day rendering',
        'Included API connectivity test script for Gemini, Tavily, and OpenWeatherMap keys',
      ],
      github: 'https://github.com/umeshrai01/tripper',
    },
    neul: {
      title: 'GitHub Activity Analyzer',
      tags: ['Local LLM', 'Time Series'],
      description:
        'Analytics dashboard and notebook exploring GitHub commit history with KMeans clustering, 14 day Prophet forecasting, and local Llama 3.2 inference through Ollama.',
      tech: ['Python', 'Ollama', 'Llama 3.2', 'Prophet', 'Scikit Learn', 'Streamlit', 'Pandas'],
      features: [
        'KMeans clustering on commit hour and message length to classify coding session patterns',
        '14 day Prophet forecast estimating short term commit cadence',
        'Zero external API cost using local Llama 3.2 via Ollama for behavioral and quality reviews',
        'Five section Streamlit interface backed by exported commit and repository CSV datasets',
      ],
      github: 'https://github.com/umeshrai01/neul_project',
      demo: 'https://youtu.be/PS68LHQ5WOU',
      demoLabel: 'Video Demo',
    },
    ipl: {
      title: 'IPL Match Win Predictor',
      tags: ['Machine Learning', 'Live App'],
      description:
        'Interactive Streamlit predictor estimating second innings win probabilities across Indian Premier League matches using historical ball by ball data.',
      tech: ['Python', 'Scikit Learn', 'Pandas', 'Streamlit'],
      features: [
        'Computes runs remaining, balls remaining, wickets in hand, CRR, and RRR at inference time',
        'Trained serialized Scikit Learn pipeline (pipe.pkl) on 2008 to 2024 match and delivery data',
        'Supports live team, city, target, score, overs, and wicket inputs',
      ],
      github: 'https://github.com/umeshrai01/ipl-match-prediction',
      demo: 'https://umeshrai01-ipl-match-prediction-app-67flje.streamlit.app',
    },
    sales: {
      title: 'Sales Forecasting App',
      tags: ['Deep Learning', 'Time Series'],
      description:
        'Time series demand forecasting web app built with TensorFlow LSTM and GRU models and served through Gradio on Hugging Face Spaces.',
      tech: ['Python', 'TensorFlow', 'LSTM / GRU', 'Gradio', 'Pandas', 'Matplotlib'],
      features: [
        '14 day sliding window iterative forecasting over a configurable 7 to 60 day horizon',
        'CSV upload pipeline with automatic date and sales column detection',
        'Outputs both a forecast dataframe and Matplotlib historical vs predicted plot',
      ],
      github: 'https://github.com/umeshrai01/sales_forcast',
      demo: 'https://huggingface.co/spaces/umeshrai01/sales_forcast',
    },
    primetrade: {
      title: 'Trader Behavior vs Bitcoin Sentiment',
      tags: ['Data Science', 'Quantitative Analysis'],
      description:
        'Empirical study of 211,224 Hyperliquid trades across Bitcoin Fear, Neutral, and Greed market regimes paired with statistical testing and classification.',
      tech: ['Python', 'Pandas', 'NumPy', 'Scikit Learn', 'Matplotlib', 'Seaborn'],
      features: [
        'Account and date level aggregation across 2,644 sentiment records and 211,224 trades',
        'Regime comparison showing higher mean PnL and position sizing during Fear days with similar hit rates',
        'Two sample t test (p = 0.47) motivating sentiment as a risk filter rather than standalone signal',
        'Random Forest profitable day classifier achieving 94% accuracy and 0.98 profit recall',
      ],
      github: 'https://github.com/umeshrai01/primetrade_project',
    },
  };

  const initProjects = () => {
    const filterBtns = $$('.filter-btn');
    const projectCards = $$('.project-card');

    // --- Filter buttons ---
    if (filterBtns.length && projectCards.length) {
      filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          filterBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');

          const category = btn.dataset.category || btn.dataset.filter || btn.textContent.trim().toLowerCase();

          projectCards.forEach((card) => {
            const cardCats = (card.dataset.category || '').split(/\s+/);
            const shouldShow = category === 'all' || cardCats.includes(category);

            if (hasGsap && !prefersReducedMotion) {
              if (shouldShow) {
                card.style.display = '';
                card.style.pointerEvents = '';
                gsap.to(card, {
                  scale: 1,
                  opacity: 1,
                  duration: 0.35,
                  ease: 'power2.out',
                });
              } else {
                gsap.to(card, {
                  scale: 0.92,
                  opacity: 0,
                  duration: 0.25,
                  ease: 'power2.in',
                  onComplete: () => {
                    card.style.display = 'none';
                    card.style.pointerEvents = 'none';
                  },
                });
              }
            } else {
              card.style.display = shouldShow ? '' : 'none';
              card.style.opacity = shouldShow ? '1' : '0';
              card.style.pointerEvents = shouldShow ? '' : 'none';
            }
          });

          if (hasScrollTrigger) {
            setTimeout(() => ScrollTrigger.refresh(), 400);
          }
        });
      });
    }

    // --- 3D tilt on project cards ---
    if (!isTouchDevice && !prefersReducedMotion && hasGsap) {
      projectCards.forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;

          gsap.to(card, {
            rotateY: x * 8,
            rotateX: -y * 8,
            transformPerspective: 800,
            duration: 0.4,
            ease: 'power2.out',
          });
        });

        card.addEventListener('mouseleave', () => {
          gsap.to(card, {
            rotateY: 0,
            rotateX: 0,
            duration: 0.6,
            ease: 'power3.out',
          });
        });
      });
    }

    // --- Stagger reveal on scroll ---
    if (projectCards.length && !prefersReducedMotion && hasGsap && hasScrollTrigger) {
      gsap.fromTo(
        projectCards,
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: projectCards[0].parentElement,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );
    }

    // --- Detail buttons (open modal) ---
    $$('.project-detail-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const projectKey =
          btn.dataset.project || btn.closest('.project-card')?.dataset.project;
        if (projectKey && projectData[projectKey]) {
          openProjectModal(projectKey);
        }
      });
    });
  };

  // ---------------------------------------------------------------------------
  // 10. PROJECT MODAL
  // ---------------------------------------------------------------------------

  const initModal = () => {
    const modal = $('#project-modal');
    if (!modal) return;

    const backdrop = $('#modal-backdrop');
    const closeBtn = $('#modal-close');

    if (backdrop) {
      backdrop.addEventListener('click', closeProjectModal);
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', closeProjectModal);
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeProjectModal();
      }
    });
  };

  /** Open the project modal with data */
  const openProjectModal = (key) => {
    const modal = $('#project-modal');
    const modalBody = $('#modal-body');
    if (!modal || !modalBody) return;

    const data = projectData[key];
    if (!data) return;

    modalBody.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'modal-header';

    if (Array.isArray(data.tags) && data.tags.length) {
      const tagsWrap = document.createElement('div');
      tagsWrap.className = 'modal-tags';
      data.tags.forEach((tag) => {
        const span = document.createElement('span');
        span.className = 'project-tag';
        span.textContent = tag;
        tagsWrap.appendChild(span);
      });
      header.appendChild(tagsWrap);
    }

    const title = document.createElement('h2');
    title.id = 'modal-title';
    title.className = 'modal-title';
    title.textContent = data.title;
    header.appendChild(title);
    modalBody.appendChild(header);

    const desc = document.createElement('p');
    desc.className = 'modal-description';
    desc.textContent = data.description;
    modalBody.appendChild(desc);

    if (Array.isArray(data.features) && data.features.length) {
      const featSec = document.createElement('div');
      featSec.className = 'modal-section';
      const featTitle = document.createElement('h3');
      featTitle.className = 'modal-section-title';
      featTitle.textContent = 'Architecture & Highlights';
      const featList = document.createElement('ul');
      featList.className = 'modal-features';
      data.features.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        featList.appendChild(li);
      });
      featSec.appendChild(featTitle);
      featSec.appendChild(featList);
      modalBody.appendChild(featSec);
    }

    if (Array.isArray(data.tech) && data.tech.length) {
      const techSec = document.createElement('div');
      techSec.className = 'modal-section';
      const techTitle = document.createElement('h3');
      techTitle.className = 'modal-section-title';
      techTitle.textContent = 'Tech Stack';
      const techWrap = document.createElement('div');
      techWrap.className = 'modal-tech';
      data.tech.forEach((item) => {
        const span = document.createElement('span');
        span.className = 'modal-tech-tag';
        span.textContent = item;
        techWrap.appendChild(span);
      });
      techSec.appendChild(techTitle);
      techSec.appendChild(techWrap);
      modalBody.appendChild(techSec);
    }

    const actions = document.createElement('div');
    actions.className = 'modal-actions';

    if (data.github) {
      const codeLink = document.createElement('a');
      codeLink.className = 'project-link';
      codeLink.href = data.github;
      codeLink.target = '_blank';
      codeLink.rel = 'noopener noreferrer';
      codeLink.textContent = 'View Source on GitHub';
      actions.appendChild(codeLink);
    }

    if (data.demo) {
      const demoLink = document.createElement('a');
      demoLink.className = 'project-link';
      demoLink.href = data.demo;
      demoLink.target = '_blank';
      demoLink.rel = 'noopener noreferrer';
      demoLink.textContent = data.demoLabel || 'Open Live Demo';
      actions.appendChild(demoLink);
    }

    if (data.note) {
      const noteEl = document.createElement('span');
      noteEl.className = 'modal-note';
      noteEl.textContent = data.note;
      actions.appendChild(noteEl);
    }

    if (actions.children.length) {
      modalBody.appendChild(actions);
    }

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (hasGsap && !prefersReducedMotion) {
      const backdrop = $('#modal-backdrop');
      const content = modal.querySelector('.modal-content');
      if (backdrop) {
        gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' });
      }
      if (content) {
        gsap.fromTo(
          content,
          { scale: 0.92, opacity: 0, y: 30 },
          { scale: 1, opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }
        );
      }
    }
  };

  /** Close the project modal */
  const closeProjectModal = () => {
    const modal = $('#project-modal');
    if (!modal) return;

    if (!hasGsap || prefersReducedMotion) {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      return;
    }

    const backdrop = $('#modal-backdrop');
    const content = modal.querySelector('.modal-content');

    const tl = gsap.timeline({
      onComplete: () => {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      },
    });

    if (content) {
      tl.to(content, { scale: 0.92, opacity: 0, y: 20, duration: 0.25, ease: 'power2.in' });
    }
    if (backdrop) {
      tl.to(backdrop, { opacity: 0, duration: 0.2 }, '-=0.1');
    }
  };

  // ---------------------------------------------------------------------------
  // 11. TIMELINE SECTION
  // ---------------------------------------------------------------------------

  const initTimeline = () => {
    if (!hasGsap || !hasScrollTrigger || prefersReducedMotion) return;
    const items = $$('.timeline-item');
    const line = $('.timeline-line');

    // --- Timeline line grows with scroll ---
    if (line) {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          transformOrigin: 'top center',
          scrollTrigger: {
            trigger: line.parentElement || line,
            start: 'top 70%',
            end: 'bottom 30%',
            scrub: 1,
          },
        }
      );
    }

    // --- Items alternate reveal ---
    if (items.length && !prefersReducedMotion) {
      items.forEach((item, i) => {
        const side = item.dataset.side || (i % 2 === 0 ? 'left' : 'right');
        const fromX = side === 'left' ? -60 : 60;

        gsap.fromTo(
          item,
          { x: fromX, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: item,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        );
      });
    }

    // --- Dot pulse animation ---
    $$('.timeline-dot .dot-pulse, .dot-pulse').forEach((pulse) => {
      ScrollTrigger.create({
        trigger: pulse,
        start: 'top 80%',
        onEnter: () => {
          gsap.fromTo(
            pulse,
            { scale: 0.5, opacity: 0 },
            {
              scale: 1.5,
              opacity: 0,
              duration: 1.2,
              repeat: -1,
              ease: 'power2.out',
            }
          );
        },
        once: true,
      });
    });
  };

  // ---------------------------------------------------------------------------
  // 12. ACHIEVEMENTS SECTION
  // ---------------------------------------------------------------------------

  const initAchievements = () => {
    const counterEls = $$('.counter-number[data-target]');
    const cards = $$('.achievement-card');

    // --- Counter animation on scroll ---
    if (counterEls.length) {
      if (hasScrollTrigger && !prefersReducedMotion) {
        ScrollTrigger.create({
          trigger: counterEls[0].closest('section') || counterEls[0],
          start: 'top 75%',
          once: true,
          onEnter: () => animateCounters(counterEls),
        });
      } else {
        animateCounters(counterEls);
      }
    }

    if (!hasGsap || !hasScrollTrigger || prefersReducedMotion) return;

    // --- Staggered card reveal ---
    if (cards.length && !prefersReducedMotion) {
      gsap.fromTo(
        cards,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: cards[0],
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    }

    // --- Subtle hover float on cards ---
    if (!isTouchDevice && !prefersReducedMotion) {
      cards.forEach((card) => {
        card.addEventListener('mouseenter', () => {
          gsap.to(card, { y: -6, duration: 0.3, ease: 'power2.out' });
        });
        card.addEventListener('mouseleave', () => {
          gsap.to(card, { y: 0, duration: 0.4, ease: 'power3.out' });
        });
      });
    }
  };

  /** Animate counter elements from 0 to data-target */
  const animateCounters = (elements) => {
    elements.forEach((el) => {
      const target = parseInt(el.dataset.target, 10);
      if (isNaN(target)) return;

      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';

      if (!hasGsap || prefersReducedMotion) {
        el.textContent = prefix + target + suffix;
        return;
      }

      const obj = { val: 0 };

      gsap.to(obj, {
        val: target,
        duration: 1.6,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = prefix + Math.round(obj.val) + suffix;
        },
      });
    });
  };

  // ---------------------------------------------------------------------------
  // 13. CONTACT FORM
  // ---------------------------------------------------------------------------

  const initContactForm = () => {
    const form = $('#contact-form');
    if (!form) return;

    // --- Floating labels ---
    const formGroups = $$('.form-group', form);
    formGroups.forEach((group) => {
      const input = group.querySelector('input, textarea');
      if (!input) return;

      const syncValueState = () => {
        group.classList.toggle('has-value', Boolean(input.value.trim()));
      };

      input.addEventListener('focus', () => {
        group.classList.add('focused');
      });

      input.addEventListener('blur', () => {
        group.classList.remove('focused');
        syncValueState();
      });

      input.addEventListener('input', syncValueState);
      syncValueState();
    });

    // --- Form submission ---
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateForm(form)) return;

      const submitBtn = form.querySelector('.btn-submit, button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.remove('success');
        submitBtn.classList.add('loading');
      }

      setTimeout(() => {
        if (submitBtn) {
          submitBtn.classList.remove('loading');
          submitBtn.classList.add('success');
        }

        const name = form.querySelector('[name="name"]')?.value || '';
        const email = form.querySelector('[name="email"]')?.value || '';
        const subject = form.querySelector('[name="subject"]')?.value || '';
        const message = form.querySelector('[name="message"]')?.value || '';

        const mailtoLink = `mailto:ukrai.ukr@gmail.com?subject=${encodeURIComponent(
          subject
        )}&body=${encodeURIComponent(
          `Name: ${name}\nEmail: ${email}\n\n${message}`
        )}`;

        window.location.href = mailtoLink;

        setTimeout(() => {
          form.reset();
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.classList.remove('loading', 'success');
          }
          formGroups.forEach((group) => group.classList.remove('has-value', 'focused'));
        }, 2000);
      }, 600);
    });
  };

  /** Validate the contact form */
  const validateForm = (form) => {
    let isValid = true;

    // Clear previous errors
    $$('.form-error', form).forEach((err) => {
      err.textContent = '';
      err.style.display = 'none';
    });

    // Name
    const name = form.querySelector('[name="name"]');
    if (name && !name.value.trim()) {
      showFieldError(name, 'Please enter your name');
      isValid = false;
    }

    // Email
    const email = form.querySelector('[name="email"]');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email) {
      if (!email.value.trim()) {
        showFieldError(email, 'Please enter your email');
        isValid = false;
      } else if (!emailRegex.test(email.value.trim())) {
        showFieldError(email, 'Please enter a valid email');
        isValid = false;
      }
    }

    // Subject
    const subject = form.querySelector('[name="subject"]');
    if (subject && !subject.value.trim()) {
      showFieldError(subject, 'Please enter a subject');
      isValid = false;
    }

    // Message
    const message = form.querySelector('[name="message"]');
    if (message && !message.value.trim()) {
      showFieldError(message, 'Please enter your message');
      isValid = false;
    }

    return isValid;
  };

  /** Show an error message for a form field */
  const showFieldError = (input, msg) => {
    const group = input.closest('.form-group');
    if (!group) return;

    let errorEl = group.querySelector('.form-error');
    if (!errorEl) {
      errorEl = document.createElement('span');
      errorEl.className = 'form-error';
      group.appendChild(errorEl);
    }
    errorEl.textContent = msg;
    errorEl.style.display = 'block';

    // Shake animation
    gsap.fromTo(
      input,
      { x: -4 },
      { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' }
    );
  };

  // ---------------------------------------------------------------------------
  // 14. FOOTER
  // ---------------------------------------------------------------------------

  const initFooter = () => {
    // --- Current year ---
    const yearEl = $('#footer-year');
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }

    // --- Back to top ---
    const backToTop = $('#back-to-top');
    if (backToTop) {
      if (hasGsap && hasScrollTrigger) {
        ScrollTrigger.create({
          trigger: document.body,
          start: '500px top',
          onEnter: () =>
            gsap.to(backToTop, { opacity: 1, scale: 1, pointerEvents: 'auto', duration: 0.3 }),
          onLeaveBack: () =>
            gsap.to(backToTop, { opacity: 0, scale: 0.8, pointerEvents: 'none', duration: 0.3 }),
        });
        gsap.set(backToTop, { opacity: 0, scale: 0.8, pointerEvents: 'none' });
      }

      backToTop.addEventListener('click', (e) => {
        e.preventDefault();
        if (hasGsap && !prefersReducedMotion) {
          gsap.to(window, {
            scrollTo: { y: 0 },
            duration: 1.2,
            ease: 'power3.inOut',
          });
        } else {
          window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      });
    }
  };

  // ---------------------------------------------------------------------------
  // 15. SMOOTH SCROLL (for any remaining anchor links)
  // ---------------------------------------------------------------------------

  const initSmoothScroll = () => {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;

      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      // Skip if it's a nav link (already handled)
      if (link.classList.contains('nav-link')) return;

      const target = $(href);
      if (!target) return;

      e.preventDefault();

      const nav = $('#main-nav');
      const offset = nav ? nav.offsetHeight + 20 : 20;

      if (hasGsap && !prefersReducedMotion) {
        gsap.to(window, {
          scrollTo: { y: target, offsetY: offset },
          duration: 1,
          ease: 'power3.inOut',
        });
      } else {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  };

  // ---------------------------------------------------------------------------
  // 16. PERFORMANCE — Reduced motion handling already integrated above
  // ---------------------------------------------------------------------------

  // ---------------------------------------------------------------------------
  // INITIALIZATION — Orchestrate everything
  // ---------------------------------------------------------------------------

  const init = async () => {
    // Start loader, then run the rest after it completes
    await initLoader();

    // Non-dependent inits
    initCursor();
    initNavigation();
    initMagneticButtons();
    initSectionReveals();
    initAbout();
    initSkills();
    initProjects();
    initModal();
    initTimeline();
    initAchievements();
    initContactForm();
    initFooter();
    initSmoothScroll();

    // Hero animations run after loader
    initHero();
    initTypingEffect();

    // Refresh ScrollTrigger after all DOM work
    if (hasScrollTrigger) {
      ScrollTrigger.refresh();
    }
  };

  init();
});
