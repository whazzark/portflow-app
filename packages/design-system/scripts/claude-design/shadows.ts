/**
 * The shadows of `theme.css` in the form Claude Design reads (issue #168). They take the
 * colour of the theme, `var(--shadow-color)`, and the smallest mixes it with transparent;
 * Claude Design drops a shadow that holds `var()`, so each theme gets its own value, with
 * the colour written in.
 */

type Variables = ReadonlyMap<string, string>

const VARIABLE = /var\(--([\w-]+)\)/g
const MIX = /color-mix\(in srgb, (rgb\([^()]*\)) (\d+(?:\.\d+)?)%, transparent\)/g
const RGB = /^rgb\((\d+(?:\.\d+)?) (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)(?: \/ (\d*\.?\d+))?\)$/

/** A colour mixed with transparent keeps its channels and takes that part of its alpha. */
function fade(colour: string, percent: string): string {
  const match = RGB.exec(colour)
  if (!match) {
    throw new Error(`A shadow mixes ${colour}: write it as rgb(r g b / a).`)
  }
  const [, red, green, blue, alpha = '1'] = match
  const faded = Math.round(Number(alpha) * Number(percent) * 100) / 10_000

  return `rgb(${red} ${green} ${blue} / ${faded})`
}

/** A shadow with the variables of one theme written in, and no function but `rgb()`. */
export function resolveShadow(value: string, variables: Variables): string {
  const written = value.replaceAll(VARIABLE, (_, name: string) => {
    const colour = variables.get(name)
    if (colour === undefined) {
      throw new Error(`A shadow reads --${name}, which the theme does not set.`)
    }

    return colour
  })
  const resolved = written.replaceAll(MIX, (_, colour: string, percent: string) =>
    fade(colour, percent),
  )
  if (/var\(|color-mix\(/.test(resolved)) {
    throw new Error(`Claude Design cannot read the shadow ${resolved}.`)
  }

  return resolved
}
