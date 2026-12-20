const ROOT_ELEMENT = '<div id="root"></div>'

/**
 * Splits the string React returns into the resource tags it hoisted and the
 * markup that belongs inside `#root`.
 *
 * React 19 hoists the resource tags it renders (a preload for a
 * `fetchPriority` image, for instance) to the very start of the output. Left
 * inside `#root` they would be part of the hydrated tree the client never
 * renders, and hydration would fail.
 */
function splitLeadingResources(rendered: string): { leading: string[]; markup: string } {
  const leading: string[] = []
  let rest = rendered.replace(/^\s+/, '')

  for (;;) {
    const tag = /^<(?:link|meta)\b[^>]*>/i.exec(rest)
    if (!tag) break

    leading.push(tag[0])
    rest = rest.slice(tag[0].length).replace(/^\s+/, '')
  }

  return { leading, markup: rest }
}

function attributesOf(tag: string): Map<string, string> {
  const attributes = new Map<string, string>()

  for (const [, name, value] of tag.matchAll(/([a-zA-Z-]+)="([^"]*)"/g)) {
    attributes.set(name!.toLowerCase(), value!)
  }

  return attributes
}

/**
 * Identity of a resource tag, independent of attribute order, quoting style and
 * the extra hints the document may carry (`fetchpriority`, `crossorigin`).
 *
 * Two `<link rel="preload" as="image">` for the same `href` are the same
 * request: the second one is noise, not a second resource.
 */
function tagKey(tag: string): string {
  const name = /^<([a-z]+)/i.exec(tag)?.[1]?.toLowerCase() ?? ''
  const attributes = attributesOf(tag)

  if (name === 'link') {
    return `link rel=${attributes.get('rel') ?? ''} as=${attributes.get('as') ?? ''} href=${attributes.get('href') ?? ''}`
  }

  return `meta ${attributes.get('name') ?? attributes.get('property') ?? ''}=${attributes.get('content') ?? ''}`
}

/**
 * Writes the prerendered markup into the empty `#root` of the built document.
 *
 * The home ships as static HTML because this is a client-rendered SPA and a
 * crawler that does not run JavaScript — most AI crawlers do not — finds
 * `#root` empty. The browser still hydrates the same markup, so the page
 * behaves exactly as before; it only arrives already written.
 *
 * Resource tags React hoisted go to `<head>`, minus the ones the document
 * already declares (`index.html` preloads the LCP photo itself).
 */
export function prerenderHtml(documentHtml: string, rendered: string): string {
  if (!documentHtml.includes(ROOT_ELEMENT)) {
    throw new Error(`prerender: no empty ${ROOT_ELEMENT} in the built index.html`)
  }

  const { leading, markup } = splitLeadingResources(rendered)
  const declared = new Set((documentHtml.match(/<(?:link|meta)\b[^>]*>/gi) ?? []).map(tagKey))
  const hoisted = leading.filter((tag) => !declared.has(tagKey(tag)))

  let html = documentHtml

  if (hoisted.length > 0) {
    const headEnd = html.indexOf('</head>')
    if (headEnd === -1) {
      throw new Error('prerender: no </head> in the built index.html')
    }

    const tags = hoisted.map((tag) => `    ${tag}`).join('\n')
    html = `${html.slice(0, headEnd)}${tags}\n  ${html.slice(headEnd)}`
  }

  // A function replacement keeps `$` sequences inside the markup literal.
  return html.replace(ROOT_ELEMENT, () => `<div id="root">${markup}</div>`)
}
