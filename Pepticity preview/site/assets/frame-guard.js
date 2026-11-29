/* frame guard (Nov 29 2026). frame-ancestors cannot be set from a meta tag on a static host, so the store refuses to show
   inside another site's frame: the page is hidden (html[data-pep-framed] body { display: none }) and, where the browser
   allows it, the top window is sent to the store itself. Same code as research-areas/research-areas.js. Changes nothing
   on the page when it is opened normally. */
try { if (window.top !== window.self) { document.documentElement.setAttribute('data-pep-framed', ''); try { window.top.location = window.self.location.href; } catch (e) { /* cross-origin: the page stays hidden */ } } } catch (e) { document.documentElement.setAttribute('data-pep-framed', ''); }
