/* A link to a section of another page (#cost, say) arrives before the page
   has rendered, so the browser finds nothing to scroll to and stays at the
   top. Once the page is drawn, and again once the type and the pinned rails
   have settled the layout, go to the section the link named. */
export function toHash() {
  const id = decodeURIComponent(window.location.hash.slice(1))
  const el = id && document.getElementById(id)
  if (el) el.scrollIntoView({ block: 'start' })
}
