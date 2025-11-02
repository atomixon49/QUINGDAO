// No necesitamos el JavaScript anterior ya que ahora manejamos la animación con CSS

window.addEventListener('load', () => {
    const loader = document.getElementById('page-loader');
    if (!loader) return;

    // Pequeño retraso para ver la animación de carga
    setTimeout(() => {
        loader.classList.add('hidden');
    }, 500);
});

// Medallón y cortinas interactividad (toggle abrir/cerrar)
document.addEventListener('DOMContentLoaded', () => {
  const doorsContainer = document.querySelector('.doors-container');
  const medallonCenter = document.querySelector('.medallon-center');
  const tools = document.querySelector('.tools-grid');
  const titleEl = document.getElementById('made-title');
  const doors = document.querySelectorAll('.door');

  if (!doorsContainer || !medallonCenter || !tools) return;

  const openDelay = 0; // sin retardo para mostrar herramientas

  const animateToolsFromCenter = () => {
    if (tools.dataset.animated) return;
    const toolCards = Array.from(tools.querySelectorAll('.tool'));
    if (!toolCards.length) return;

    const gridRect = tools.getBoundingClientRect();
    const centerX = gridRect.left + gridRect.width / 2;
    const centerY = gridRect.top + gridRect.height / 2;

    toolCards.forEach((tool, index) => {
      const rect = tool.getBoundingClientRect();
      const cardCenterX = rect.left + rect.width / 2;
      const cardCenterY = rect.top + rect.height / 2;
      const translateX = centerX - cardCenterX;
      const translateY = centerY - cardCenterY;

      tool.animate([
        { transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(0.4)`, opacity: 0 },
        { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 }
      ], {
        duration: 450,
        delay: index * 50,
        easing: 'cubic-bezier(0.18, 0.7, 0.17, 1.02)',
        fill: 'forwards'
      });
    });

    tools.dataset.animated = 'true';
  };

  function openDoors() {
    if (doorsContainer.classList.contains('opened')) return;
    doorsContainer.classList.add('opened');
    // limpiar hover inline que pueda interferir
    const ringFront = medallonCenter.querySelector('.ring-front');
    if (ringFront) ringFront.style.transform = '';
    // mostrar herramientas sin retardo
    setTimeout(() => {
      tools.classList.add('show');
      if (titleEl) titleEl.textContent = 'Herramientas usadas';
      requestAnimationFrame(() => requestAnimationFrame(animateToolsFromCenter));
    }, openDelay);
  }

  function closeDoors() {
    tools.classList.remove('show');
    tools.dataset.animated = '';
    if (titleEl) titleEl.textContent = 'Con qué fue hecho';
    doorsContainer.classList.remove('opened');
    // Reset animación/posición del medallón
    medallonCenter.style.animation = 'none';
    medallonCenter.style.transform = 'translate(-50%, -50%)';
    // Forzar reflow y limpiar
    requestAnimationFrame(() => { medallonCenter.style.animation = ''; });
  }

  const toggleDoors = () => {
    if (doorsContainer.classList.contains('opened')) {
      closeDoors();
    } else {
      openDoors();
    }
  };

  medallonCenter.addEventListener('click', toggleDoors);
  doors.forEach(d => d.addEventListener('click', toggleDoors));
});

// Smooth snap control for Inspiración section
document.addEventListener('DOMContentLoaded', () => {
  const inspoScroller = document.querySelector('.inspo-scroller');
  if (!inspoScroller) return;

  const slides = Array.from(document.querySelectorAll('.inspo-section'));
  let currentIndex = 0;
  let isScrolling = false;
  let scrollTimeout;

  function snapToSlide(index) {
    if (index < 0 || index >= slides.length) return;
    isScrolling = true;
    currentIndex = index;
    slides[index].scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    setTimeout(() => {
      isScrolling = false;
    }, 800);
  }

  inspoScroller.addEventListener('wheel', (e) => {
    if (isScrolling) {
      e.preventDefault();
      return;
    }

    clearTimeout(scrollTimeout);
    
    // Más sensible: detecta scroll más pequeño
    if (Math.abs(e.deltaY) > 15) {
      scrollTimeout = setTimeout(() => {
        const direction = e.deltaY > 0 ? 1 : -1;
        const nextIndex = currentIndex + direction;
        
        if (nextIndex >= 0 && nextIndex < slides.length) {
          snapToSlide(nextIndex);
        }
      }, 10); // Reducido de 50ms a 10ms para respuesta más rápida
    }
  }, { passive: false });

  // Observe which slide is in view
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !isScrolling) {
        currentIndex = slides.indexOf(entry.target);
      }
    });
  }, { threshold: 0.5 });

  slides.forEach(slide => observer.observe(slide));
});

// Efectos para galería expandible
document.addEventListener('DOMContentLoaded', () => {
  // Verificar que GSAP y ScrollTrigger estén disponibles
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    console.warn('GSAP o ScrollTrigger no están disponibles');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Animación de entrada para la galería expandible (sin opacidad para que siempre sea visible)
  gsap.fromTo(
    '.gallery-box',
    { y: 40 },
    {
      scrollTrigger: {
        trigger: '.gallery-expandable',
        start: 'top 85%',
        end: 'bottom 20%',
        toggleActions: 'play none none reverse'
      },
      y: 0,
      duration: 0.6,
      stagger: 0.08,
      ease: 'power3.out',
      immediateRender: false
    }
  );

  // Animación de texto revelado que desaparece
  const opacityReveal = document.querySelector(".opacity-reveal");
  if (opacityReveal) {
    gsap
      .timeline({
        scrollTrigger: {
          trigger: ".section-stick",
          start: "top top",
          end: "bottom top",
          scrub: 1
        }
      })
      .fromTo(".opacity-reveal", 
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" }
      )
      .to(".opacity-reveal", {
        opacity: 0,
        scale: 1.2,
        duration: 0.3,
        ease: "power2.in"
      }, "+=0.5");
  }
});

// Agregar efecto hover suave al medallón (aro frontal)
document.addEventListener('DOMContentLoaded', () => {
  const medallonCenter = document.querySelector('.medallon-center');
  if (!medallonCenter) return;

  const ringFront = medallonCenter.querySelector('.ring-front');
  if (!ringFront) return;

  medallonCenter.addEventListener('mouseenter', () => {
    ringFront.style.transform = 'scale(0.92) rotate(15deg)';
  });

  medallonCenter.addEventListener('mouseleave', () => {
    ringFront.style.transform = 'scale(0.90) rotate(0deg)';
  });
});

// Time Cards Effect para Proyectos
const projectsData = [
  {
    place: 'GitHub Repository',
    title: 'BLOG',
    title2: 'CHINO',
    description: 'Sitio web inspirado en la cultura china con efectos scroll-driven y animaciones interactivas. Implementado con HTML5, CSS3 y JavaScript vanilla.',
    image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80'
  },
  {
    place: 'GitHub Repository',
    title: 'GALERÍA',
    title2: '3D CHINA',
    description: 'Galería interactiva con efectos 3D modernos que muestra la belleza de la cultura china. Incluye animaciones de tilt y transiciones suaves.',
    image: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?auto=format&fit=crop&w=1600&q=80'
  },
  {
    place: 'GitHub Repository',
    title: 'EFECTOS',
    title2: 'SCROLL',
    description: 'Colección de efectos de scroll modernos y animaciones CSS. Incluye parallax, reveal animations y transiciones cinematográficas.',
    image: 'https://images.unsplash.com/photo-1476725992692-552ed9bcd874?auto=format&fit=crop&w=1600&q=80'
  },
  {
    place: 'GitHub Repository',
    title: 'LANDING',
    title2: 'PAGE',
    description: 'Landing page moderna con diseño responsivo y animaciones fluidas. Optimizada para conversión y experiencia de usuario.',
    image: 'https://images.unsplash.com/photo-1559827291-72ee739d0d9a?auto=format&fit=crop&w=1600&q=80'
  },
  {
    place: 'GitHub Repository',
    title: 'PORTFOLIO',
    title2: 'INTERACTIVO',
    description: 'Portfolio personal con efectos interactivos y diseño minimalista. Incluye secciones de proyectos, habilidades y contacto.',
    image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1600&q=80'
  },
  {
    place: 'GitHub Repository',
    title: 'WEB',
    title2: 'COMPONENTS',
    description: 'Biblioteca de componentes web reutilizables con estilos modernos. Incluye botones, cards, modales y más elementos UI.',
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80'
  }
];

const getProjectCard = (index) => `#card-projects${index}`;
const getProjectCardContent = (index) => `#card-content-projects-${index}`;
const getProjectSliderItem = (index) => `#slide-item-projects-${index}`;

function animateProjects(target, duration, properties) {
  return new Promise((resolve) => {
    gsap.to(target, {
      ...properties,
      duration: duration,
      onComplete: resolve,
    });
  });
}

let projectOrder = [0, 1, 2, 3, 4, 5];
let projectDetailsEven = true;
let projectOffsetTop = 200;
let projectOffsetLeft = 700;
let projectCardWidth = 200;
let projectCardHeight = 300;
let projectGap = 40;
let projectNumberSize = 50;
const projectEase = "sine.inOut";

function initProjects() {
  const projectsSection = document.getElementById('proyectos');
  if (!projectsSection) return;

  const projectsDemo = document.getElementById('projects-demo');
  if (!projectsDemo) return;

  const projectCards = projectsData.map((i, index) => 
    `<div class="card-projects" id="card-projects${index}" style="background-image:url(${i.image})"></div>`
  ).join('');

  const projectCardContents = projectsData.map((i, index) => 
    `<div class="card-content-projects" id="card-content-projects-${index}">
      <div class="content-start-projects"></div>
      <div class="content-place-projects">${i.place}</div>
      <div class="content-title-1-projects">${i.title}</div>
      <div class="content-title-2-projects">${i.title2}</div>
    </div>`
  ).join('');

  const projectSlideNumbers = projectsData.map((_, index) => 
    `<div class="item" id="slide-item-projects-${index}">${index + 1}</div>`
  ).join('');

  projectsDemo.innerHTML = projectCards + projectCardContents;
  const slideNumbersEl = document.getElementById('slide-numbers-projects');
  if (slideNumbersEl) {
    slideNumbersEl.innerHTML = projectSlideNumbers;
  }

  const [active, ...rest] = projectOrder;
  const detailsActive = projectDetailsEven ? "#details-projects-even" : "#details-projects-odd";
  const detailsInactive = projectDetailsEven ? "#details-projects-odd" : "#details-projects-even";
  const { innerHeight: height, innerWidth: width } = window;
  projectOffsetTop = height - 430;
  projectOffsetLeft = width - 830;

  gsap.set("#pagination-projects", {
    top: projectOffsetTop + 330,
    left: projectOffsetLeft,
    y: 200,
    opacity: 0,
    zIndex: 60,
  });

  gsap.set(getProjectCard(active), {
    x: 0,
    y: 0,
    width: window.innerWidth,
    height: window.innerHeight,
  });
  
  gsap.set(getProjectCardContent(active), { x: 0, y: 0, opacity: 0 });
  gsap.set(detailsActive, { opacity: 0, zIndex: 22, x: -200 });
  gsap.set(detailsInactive, { opacity: 0, zIndex: 12 });
  gsap.set(`${detailsInactive} .text-projects`, { y: 100 });
  gsap.set(`${detailsInactive} .title-projects-1`, { y: 100 });
  gsap.set(`${detailsInactive} .title-projects-2`, { y: 100 });
  gsap.set(`${detailsInactive} .desc-projects`, { y: 50 });
  gsap.set(`${detailsInactive} .cta-projects`, { y: 60 });

  gsap.set(".progress-sub-foreground-projects", {
    width: 500 * (1 / projectOrder.length) * (active + 1),
  });

  rest.forEach((i, index) => {
    gsap.set(getProjectCard(i), {
      x: projectOffsetLeft + 400 + index * (projectCardWidth + projectGap),
      y: projectOffsetTop,
      width: projectCardWidth,
      height: projectCardHeight,
      zIndex: 30,
      borderRadius: 10,
    });
    gsap.set(getProjectCardContent(i), {
      x: projectOffsetLeft + 400 + index * (projectCardWidth + projectGap),
      zIndex: 40,
      y: projectOffsetTop + projectCardHeight - 100,
    });
    gsap.set(getProjectSliderItem(i), { x: (index + 1) * projectNumberSize });
  });

  gsap.set(".indicator-projects", { x: -window.innerWidth });

  const startDelay = 0.6;

  gsap.to(".cover-projects", {
    x: width + 400,
    delay: 0.5,
    ease: projectEase,
    onComplete: () => {
      setTimeout(() => {
        loopProjects();
      }, 500);
    },
  });

  rest.forEach((i, index) => {
    gsap.to(getProjectCard(i), {
      x: projectOffsetLeft + index * (projectCardWidth + projectGap),
      zIndex: 30,
      ease: projectEase,
      delay: startDelay,
    });
    gsap.to(getProjectCardContent(i), {
      x: projectOffsetLeft + index * (projectCardWidth + projectGap),
      zIndex: 40,
      ease: projectEase,
      delay: startDelay,
    });
  });

  gsap.to("#pagination-projects", { y: 0, opacity: 1, ease: projectEase, delay: startDelay });
  gsap.to(detailsActive, { opacity: 1, x: 0, ease: projectEase, delay: startDelay });
}

function stepProjects() {
  return new Promise((resolve) => {
    projectOrder.push(projectOrder.shift());
    projectDetailsEven = !projectDetailsEven;

    const detailsActive = projectDetailsEven ? "#details-projects-even" : "#details-projects-odd";
    const detailsInactive = projectDetailsEven ? "#details-projects-odd" : "#details-projects-even";

    document.querySelector(`${detailsActive} .text-projects`).textContent = projectsData[projectOrder[0]].place;
    document.querySelector(`${detailsActive} .title-projects-1`).textContent = projectsData[projectOrder[0]].title;
    document.querySelector(`${detailsActive} .title-projects-2`).textContent = projectsData[projectOrder[0]].title2;
    document.querySelector(`${detailsActive} .desc-projects`).textContent = projectsData[projectOrder[0]].description;

    gsap.set(detailsActive, { zIndex: 22 });
    gsap.to(detailsActive, { opacity: 1, delay: 0.4, ease: projectEase });
    gsap.to(`${detailsActive} .text-projects`, { y: 0, delay: 0.1, duration: 0.7, ease: projectEase });
    gsap.to(`${detailsActive} .title-projects-1`, { y: 0, delay: 0.15, duration: 0.7, ease: projectEase });
    gsap.to(`${detailsActive} .title-projects-2`, { y: 0, delay: 0.15, duration: 0.7, ease: projectEase });
    gsap.to(`${detailsActive} .desc-projects`, { y: 0, delay: 0.3, duration: 0.4, ease: projectEase });
    gsap.to(`${detailsActive} .cta-projects`, { y: 0, delay: 0.35, duration: 0.4, onComplete: resolve, ease: projectEase });
    gsap.set(detailsInactive, { zIndex: 12 });

    const [active, ...rest] = projectOrder;
    const prv = rest[rest.length - 1];

    gsap.set(getProjectCard(prv), { zIndex: 10 });
    gsap.set(getProjectCard(active), { zIndex: 20 });
    gsap.to(getProjectCard(prv), { scale: 1.5, ease: projectEase });

    gsap.to(getProjectCardContent(active), { y: projectOffsetTop + projectCardHeight - 10, opacity: 0, duration: 0.3, ease: projectEase });
    gsap.to(getProjectSliderItem(active), { x: 0, ease: projectEase });
    gsap.to(getProjectSliderItem(prv), { x: -projectNumberSize, ease: projectEase });
    gsap.to(".progress-sub-foreground-projects", { width: 500 * (1 / projectOrder.length) * (active + 1), ease: projectEase });

    gsap.to(getProjectCard(active), {
      x: 0,
      y: 0,
      ease: projectEase,
      width: window.innerWidth,
      height: window.innerHeight,
      borderRadius: 0,
      onComplete: () => {
        const xNew = projectOffsetLeft + (rest.length - 1) * (projectCardWidth + projectGap);
        gsap.set(getProjectCard(prv), {
          x: xNew,
          y: projectOffsetTop,
          width: projectCardWidth,
          height: projectCardHeight,
          zIndex: 30,
          borderRadius: 10,
          scale: 1,
        });

        gsap.set(getProjectCardContent(prv), {
          x: xNew,
          y: projectOffsetTop + projectCardHeight - 100,
          opacity: 1,
          zIndex: 40,
        });
        gsap.set(getProjectSliderItem(prv), { x: rest.length * projectNumberSize });

        gsap.set(detailsInactive, { opacity: 0 });
        gsap.set(`${detailsInactive} .text-projects`, { y: 100 });
        gsap.set(`${detailsInactive} .title-projects-1`, { y: 100 });
        gsap.set(`${detailsInactive} .title-projects-2`, { y: 100 });
        gsap.set(`${detailsInactive} .desc-projects`, { y: 50 });
        gsap.set(`${detailsInactive} .cta-projects`, { y: 60 });
      },
    });

    rest.forEach((i, index) => {
      if (i !== prv) {
        const xNew = projectOffsetLeft + index * (projectCardWidth + projectGap);
        gsap.set(getProjectCard(i), { zIndex: 30 });
        gsap.to(getProjectCard(i), {
          x: xNew,
          y: projectOffsetTop,
          width: projectCardWidth,
          height: projectCardHeight,
          ease: projectEase,
          delay: 0.1 * (index + 1),
        });

        gsap.to(getProjectCardContent(i), {
          x: xNew,
          y: projectOffsetTop + projectCardHeight - 100,
          opacity: 1,
          zIndex: 40,
          ease: projectEase,
          delay: 0.1 * (index + 1),
        });
        gsap.to(getProjectSliderItem(i), { x: (index + 1) * projectNumberSize, ease: projectEase });
      }
    });
  });
}

async function loopProjects() {
  await animateProjects(".indicator-projects", 2, { x: 0 });
  await animateProjects(".indicator-projects", 0.8, { x: window.innerWidth, delay: 0.3 });
  gsap.set(".indicator-projects", { x: -window.innerWidth });
  await stepProjects();
  loopProjects();
}

// Inicializar proyectos cuando el DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initProjects);
} else {
  initProjects();
}

// Intro overlay interactividad
document.addEventListener('DOMContentLoaded', () => {
  const brand = document.getElementById('brand-unir');
  const overlay = document.getElementById('intro-overlay');
  if (!brand || !overlay) return;

  const center = overlay.querySelector('.intro-center');
  const scene2 = document.getElementById('scene2');
  const white = document.getElementById('white-overlay');
  const ring = overlay.querySelector('.intro-ring');
  const medal = overlay.querySelector('.intro-medal');
  let spinRingAnim = null;
  let spinMedalAnim = null;
  let parallaxOn = false;

  function crossSceneTransition(switchSceneFn) {
    if (!white) { switchSceneFn(); return; }
    white.classList.add('show');
    setTimeout(() => {
      switchSceneFn();
      setTimeout(() => white.classList.remove('show'), 80);
    }, 420);
  }

  function resetParallaxVars() {
    if (!scene2) return;
    const s = scene2.style;
    s.setProperty('--px-sky', '0px'); s.setProperty('--py-sky', '0px');
    s.setProperty('--px-city', '0px'); s.setProperty('--py-city', '0px');
    s.setProperty('--px-title', '0px'); s.setProperty('--py-title', '0px');
    s.setProperty('--px-cloudL', '0px'); s.setProperty('--py-cloudL', '0px');
    s.setProperty('--px-cloudR', '0px'); s.setProperty('--py-cloudR', '0px');
  }

  function onParallaxMove(e) {
    if (!scene2) return;
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    const nx = (e.clientX - w / 2) / w; // -0.5..0.5
    const ny = (e.clientY - h / 2) / h;
    // Multipliers (px)
    const skyX = -nx * 8, skyY = -ny * 6;     // fondo, leve y opuesto
    const cityX = -nx * 12, cityY = -ny * 10;  // medio
    const titleX = nx * 10, titleY = ny * 8;   // frente, sigue al mouse
    const cloudX = nx * 16, cloudY = ny * 10;  // nubes, más marcado
    const s = scene2.style;
    s.setProperty('--px-sky', `${skyX}px`); s.setProperty('--py-sky', `${skyY}px`);
    s.setProperty('--px-city', `${cityX}px`); s.setProperty('--py-city', `${cityY}px`);
    s.setProperty('--px-title', `${titleX}px`); s.setProperty('--py-title', `${titleY}px`);
    s.setProperty('--px-cloudL', `${cloudX}px`