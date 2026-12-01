import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@portflow/design-system/atoms/breadcrumb'
import { ThemeMatrix, ThemeMatrixSurface } from '@portflow/design-system/storybook/theme-matrix'

const meta = {
  title: 'Atoms/Breadcrumb',
  component: Breadcrumb,
} satisfies Meta<typeof Breadcrumb>

export default meta
type Story = StoryObj<typeof meta>

/** One page alone, a path of two, a path cut short, and a long name on a line of its own. */
function Paths() {
  return (
    <div className="flex max-w-sm flex-col gap-4">
      <Breadcrumb aria-label="Breadcrumb, one page">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage>Discharges</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Breadcrumb aria-label="Breadcrumb, two pages">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#discharges">Discharges</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Northern Gull</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Breadcrumb aria-label="Breadcrumb, cut short">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#discharges">Discharges</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Rotation 12</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Breadcrumb aria-label="Breadcrumb, a long name">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#discharges">Discharges</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>
              Northern Gull, North quay, berth 4, beside the grain silos
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  )
}

/**
 * Every path in each theme, on the page and on a surface: the pages above in muted text,
 * links that turn to text on hover; the page shown in text, not a link. Tab to a link for
 * its focus ring. A long name goes to a line of its own, cut with an ellipsis if it is
 * longer still.
 */
export const Variants: Story = {
  render: () => (
    <ThemeMatrix>
      <Paths />
      <ThemeMatrixSurface>
        <Paths />
      </ThemeMatrixSurface>
    </ThemeMatrix>
  ),
}
