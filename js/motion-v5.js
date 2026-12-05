// Améliorations progressives : pas de dépendance à Supabase.
// Aucun élément n'est caché si les animations ne sont pas prises en charge.
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced && 'IntersectionObserver' in window) {
  const targets = document.querySelectorAll('.section-header, .feature-card, .service-card, .contact-box, .panel, .band-inner, .gallery-tile, .hero-grid > div, .page-head .shell, .metric, .admin-card');
  const observer = new IntersectionObserver((entries, obs) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    }
  }, {threshold: 0.06, rootMargin: '0px 0px -24px 0px'});
  targets.forEach((element, index) => {
    element.classList.add('reveal');
    // Les éléments visibles au chargement apparaissent immédiatement.
    if (element.getBoundingClientRect().top < window.innerHeight * 0.8) {
      element.classList.add('is-visible');
    } else {
      observer.observe(element);
    }
  });
  document.documentElement.classList.add('motion-ready');
}
