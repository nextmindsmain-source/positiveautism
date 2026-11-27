// Stories are stored as [tag, text] blocks. The editor shows them as simple text:
// "## Heading", "### Small heading", "- list item", and a blank line between paragraphs.
export const toText = (blocks = []) =>
  blocks.reduce((out, [tag, text], i) => {
    const prefix = tag === 'h2' ? '## ' : tag === 'h3' || tag === 'h4' ? '### ' : tag === 'li' ? '- ' : ''
    const tight = tag === 'li' && blocks[i - 1]?.[0] === 'li'
    return out + (i === 0 ? '' : tight ? '\n' : '\n\n') + prefix + text
  }, '')

export const toBlocks = (text) => {
  const blocks = []
  let paragraph = []
  const flush = () => {
    if (paragraph.length) blocks.push(['p', paragraph.join(' ')])
    paragraph = []
  }
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    const mark = line.match(/^(##|###|-)\s+(.*)$/)
    if (!line) flush()
    else if (mark) {
      flush()
      blocks.push([mark[1] === '##' ? 'h2' : mark[1] === '###' ? 'h3' : 'li', mark[2]])
    } else paragraph.push(line)
  }
  flush()
  return blocks
}

export const slugify = (s) =>
  s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90)

export const readingMinutes = (blocks) =>
  Math.max(1, Math.round(blocks.reduce((n, [, t]) => n + t.split(/\s+/).length, 0) / 220))
