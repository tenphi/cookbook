/**
 * Bring an old fragment to its current place. A section moved to another page
 * leaves a notice with its old ID: follow its link, replacing this history
 * entry so Back does not return to the notice. A legacy heading ID shows the
 * heading's canonical ID in the address bar, for copying.
 */
export function followFragment(): void {
  let id: string;
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    return;
  }
  const target = id ? document.getElementById(id) : null;
  if (!target) return;
  const moved = target.dataset.movedTo;
  if (moved) {
    location.replace(new URL(moved, location.href).href);
    return;
  }
  const heading =
    target.dataset.headingAlias === undefined
      ? undefined
      : target.closest("h1, h2, h3, h4, h5, h6");
  if (heading?.id)
    history.replaceState(
      history.state,
      "",
      `${location.pathname}${location.search}#${encodeURIComponent(heading.id)}`,
    );
}

followFragment();
document.addEventListener("astro:page-load", followFragment);
window.addEventListener("hashchange", followFragment);
