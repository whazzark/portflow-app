import { type StaticDataRouteOption, useMatch, useMatches } from '@tanstack/react-router'

/**
 * What a layout shows above the screen: the `staticData` of the deepest route that has a
 * title. The route that draws the layout comes first when it has one: the root route, for a
 * path that matches no route, even below a screen (`/login/nowhere`).
 */
export function useTitledStaticData(): StaticDataRouteOption | undefined {
  const { staticData } = useMatch({ strict: false })
  const matches = useMatches()

  if (staticData.title !== undefined) {
    return staticData
  }

  return matches.findLast((match) => match.staticData.title !== undefined)?.staticData
}
