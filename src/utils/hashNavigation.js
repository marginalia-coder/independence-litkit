// A same-hash link does not fire hashchange. Recognise ordinary internal
// link activation without interfering with modified clicks or external links.
export function isSameHashActivation(event, location) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false
  const anchor = event.target?.closest?.('a[href]')
  if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return false
  const href = anchor.getAttribute('href')
  return Boolean(href?.startsWith('#/') && href === location.hash)
}
