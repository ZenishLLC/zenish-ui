/** Keeps demo links in place from the first moment, before React is ready to do it. */
export const demoLinkScript = `addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("[data-demo] a[href]");if(!a)return;var h=a.getAttribute("href");if(h.length>1&&h[0]==="#"&&document.getElementById(h.slice(1)))return;e.preventDefault()})`;
