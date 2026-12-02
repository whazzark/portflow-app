import { type StaticDataRouteOption, useMatches } from '@tanstack/react-router'

/**
 * The `staticData` of the deepest route shown that has a title: what its layout shows above
 * the screen.
 */
export function useTitledStaticData(): StaticDataRouteOption | undefined {
  const matches = useMatches()

  return matches.findLast((match) => match.staticData.title !== undefined)?.staticData
}
