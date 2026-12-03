/* =========================================================================
   nostream_new_n_design.js — Theme-Handling fuer alle Seiten mit nostream_new_n_design.css.

   Wird im <head> als blockierendes <script src> eingebunden, damit das Theme
   vor dem ersten Paint steht und nichts aufblitzt.

   Zwei Aufgaben:
     1. Gespeichertes Theme (light/dark) sofort auf <html> setzen.
        Ohne Auswahl greift prefers-color-scheme aus nostream_new_n_design.css.
     2. Nach DOMContentLoaded den Umschalter in den <header> haengen.
        Bewusst per JS, damit der Nav-Block in allen HTML-Dateien
        byte-identisch bleibt (siehe CLAUDE.md: kein Templating).

   In der App (?platform=app) macht das Skript nichts ausser Dark erzwingen:
   die eingebettete Ansicht der news/-Seiten soll unveraendert schwarz sein.
   ========================================================================= */
(function () {
    var root = document.documentElement;
    var STORAGE_KEY = 'nnd-theme';

    function embedded() {
        try {
            return new URLSearchParams(window.location.search).get('platform') === 'app';
        } catch (e) {
            return false;
        }
    }

    /* In-App-Ansicht: schwarz erzwingen, sonst nichts anfassen. */
    if (embedded()) {
        root.setAttribute('data-theme', 'dark');
        root.setAttribute('data-embedded', 'true');
        return;
    }

    function stored() {
        try {
            return localStorage.getItem(STORAGE_KEY);
        } catch (e) {
            return null; /* localStorage gesperrt — dann gilt prefers-color-scheme */
        }
    }

    var saved = stored();
    if (saved === 'light' || saved === 'dark') {
        root.setAttribute('data-theme', saved);
    }

    function current() {
        var t = root.getAttribute('data-theme');
        return (t === 'light' || t === 'dark') ? t : 'system';
    }

    document.addEventListener('DOMContentLoaded', function () {
        var header = document.querySelector('header');
        if (!header || document.querySelector('.nnd-theme-toggle')) return;

        var glyphs = { light: '○', dark: '●', system: '◐' };
        var next = { system: 'light', light: 'dark', dark: 'system' };

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nnd-theme-toggle';

        function paint() {
            var mode = current();
            btn.textContent = glyphs[mode];
            btn.title = 'Colour theme: ' + mode;
            btn.setAttribute('aria-label', 'Colour theme: ' + mode + '. Click to change.');
        }

        btn.addEventListener('click', function () {
            var mode = next[current()];
            if (mode === 'system') {
                root.removeAttribute('data-theme');
            } else {
                root.setAttribute('data-theme', mode);
            }
            try {
                if (mode === 'system') {
                    localStorage.removeItem(STORAGE_KEY);
                } else {
                    localStorage.setItem(STORAGE_KEY, mode);
                }
            } catch (e) { /* Auswahl gilt dann nur fuer diese Seite */ }
            paint();
        });

        paint();
        header.appendChild(btn);
    });
})();
