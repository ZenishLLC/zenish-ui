/**
 * Keeps demo links in place until React takes over. It listens on the way down,
 * because React stops clicks on a section it has not finished waking up.
 */
export const demoLinkScript = `addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("[data-demo]:not([data-live]) a[href]");if(!a)return;var h=a.getAttribute("href");if(h.length>1&&h[0]==="#"&&document.getElementById(h.slice(1)))return;e.preventDefault()},true)`;
