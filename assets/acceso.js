/* =========================================================
   Acceso al portal de fichas (único lugar donde vive la clave)
   - Portada:  <script src="assets/acceso.js" data-pagina="portada"></script>
   - Ficha:    <script src="../../assets/acceso.js" data-pagina="ficha" data-ficha="<carpeta>"></script>
   Al migrar a la web propia (Hostinger + inicio de sesión con Google),
   se quita esa línea de cada página y la revisión pasa al servidor.
   ========================================================= */
(function () {
    var CLAVE = 'SERGIOR';                          // se compara sin distinguir mayúsculas
    var LLAVE_SESION = 'rpat_Sergio-R_acceso'; // dónde se recuerda el acceso en esta pestaña

    var script = document.currentScript;
    var pagina = script ? script.getAttribute('data-pagina') : '';

    function tieneAcceso() {
        try { return sessionStorage.getItem(LLAVE_SESION) === 'true'; } catch (e) { return false; }
    }
    function guardarAcceso() {
        try { sessionStorage.setItem(LLAVE_SESION, 'true'); } catch (e) { /* sin almacenamiento */ }
    }

    /* ---------- FICHA: si no hay acceso, regresar a la portada ---------- */
    if (pagina === 'ficha') {
        if (!tieneAcceso()) {
            var ficha = script.getAttribute('data-ficha') || '';
            document.documentElement.style.visibility = 'hidden';
            location.replace('../../' + (ficha ? '?f=' + encodeURIComponent(ficha) : ''));
        }
        return;
    }

    /* ---------- PORTADA: pantalla de acceso ---------- */
    if (pagina === 'portada') {
        // Si el cliente venía de una ficha, lo regresamos a ella al entrar
        function irAFichaPedida() {
            var m = /[?&]f=([A-Za-z0-9\-_]+)/.exec(location.search);
            if (m) { location.replace('fichas/' + m[1] + '/'); return true; }
            return false;
        }

        if (tieneAcceso() && irAFichaPedida()) return;
        if (tieneAcceso()) document.documentElement.classList.add('con-acceso'); // la pantalla de acceso no parpadea al volver

        document.addEventListener('DOMContentLoaded', function () {
            var pantalla = document.getElementById('lock-screen');
            var formulario = document.getElementById('lock-form');
            var campo = document.getElementById('lock-password');
            var error = document.getElementById('lock-error');
            if (!pantalla || !formulario) return;

            function abrir() {
                guardarAcceso();
                if (irAFichaPedida()) return;
                pantalla.classList.add('unlocked');
            }

            if (tieneAcceso()) {
                pantalla.classList.add('unlocked');
            } else {
                setTimeout(function () { try { campo.focus(); } catch (e) {} }, 50);
            }

            formulario.addEventListener('submit', function (e) {
                e.preventDefault();
                if (campo.value.trim().toUpperCase() === CLAVE) {
                    error.textContent = '';
                    abrir();
                } else {
                    error.textContent = 'Clave incorrecta. Verifique la clave proporcionada.';
                    campo.focus();
                    campo.select();
                }
            });
        });
    }
})();
