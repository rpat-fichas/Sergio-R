/* Animaciones del portal y de las fichas (ver animaciones.css).
   Se incluye en el <head>; sin JavaScript o en navegadores antiguos la página se ve completa y sin animar. */
(function () {
    var raiz = document.documentElement;
    var quieto = window.matchMedia('(prefers-reduced-motion: reduce)');

    function carpetaDe(url) {
        var m = /\/fichas\/([^\/?#]+)\//.exec(url || '');
        return m ? decodeURIComponent(m[1]) : '';
    }
    var actual = carpetaDe(location.pathname);
    if (actual) raiz.setAttribute('data-ficha', actual);

    /* ---------- Elemento compartido: tarjeta del tablero <-> título de la ficha ---------- */
    function tituloEnTablero(carpeta) {
        var items = document.querySelectorAll('.idx-item[data-carpeta]');
        for (var i = 0; i < items.length; i++) {
            if (items[i].getAttribute('data-carpeta') === carpeta) return items[i].querySelector('.idx-title');
        }
        return null;
    }
    function compartir(e, url) {
        if (actual || !e.viewTransition) return;
        var t = tituloEnTablero(carpetaDe(url));
        if (!t) return;
        t.style.viewTransitionName = 'ficha-titulo';
        var quitar = function () { t.style.viewTransitionName = ''; };
        e.viewTransition.finished.then(quitar, quitar);
    }
    window.addEventListener('pageswap', function (e) {
        if (e.activation && e.activation.entry) compartir(e, e.activation.entry.url);
    });
    window.addEventListener('pagereveal', function (e) {
        var act = window.navigation && window.navigation.activation;
        if (act && act.from) compartir(e, act.from.url);
    });

    /* ---------- Lista del tablero: las tarjetas se desplazan a su nuevo lugar ---------- */
    window.animarLista = function (lista, pintar) {
        if (quieto.matches || !document.startViewTransition || !lista.children.length || document.querySelector('.filtros-panel.abierto')) { pintar(); return; }
        function nombrar(si) {
            Array.prototype.forEach.call(lista.children, function (n) {
                n.style.viewTransitionName = si ? 'tarjeta-' + n.getAttribute('data-carpeta').replace(/[^A-Za-z0-9_-]/g, '_') : '';
            });
        }
        nombrar(true);
        raiz.classList.add('anim-lista');
        var vt = document.startViewTransition(function () { pintar(); nombrar(true); });
        window.animarLista.ultima = vt;
        var fin = function () {
            if (window.animarLista.ultima !== vt) return;
            nombrar(false);
            raiz.classList.remove('anim-lista');
        };
        vt.ready.catch(function () { /* se interrumpió por un cambio más reciente */ });
        vt.finished.then(fin, fin);
    };

    /* ---------- Desenfoque: las secciones se enfocan al llegar a ellas ---------- */
    document.addEventListener('DOMContentLoaded', function () {
        if (!actual || quieto.matches || !('IntersectionObserver' in window)) return;
        var limite = window.innerHeight;
        var bloques = Array.prototype.filter.call(document.querySelectorAll('.card-presentation'), function (n) {
            return n.getBoundingClientRect().top > limite;
        });
        function mostrar(n) {
            if (!n.classList.contains('anim-espera')) return;
            n.classList.remove('anim-espera');
            n.classList.add('anim-entra');
            n.addEventListener('animationend', function fin(ev) {
                if (ev.target !== n) return;
                n.classList.remove('anim-entra');
                n.removeEventListener('animationend', fin);
            });
        }
        var obs = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (x) { if (x.isIntersecting) { obs.unobserve(x.target); mostrar(x.target); } });
        }, { rootMargin: '0px 0px -40px 0px' });
        bloques.forEach(function (n) { n.classList.add('anim-espera'); obs.observe(n); });
        window.addEventListener('beforeprint', function () { bloques.forEach(function (n) { n.classList.remove('anim-espera'); }); });
    });
})();
