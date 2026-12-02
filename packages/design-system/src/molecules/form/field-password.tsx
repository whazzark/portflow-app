import { EyeIcon, EyeOffIcon } from 'lucide-react'
import { type ComponentProps, createContext, use, useState } from 'react'

import { InputGroupAddon, InputGroupButton } from '@portflow/design-system/atoms/input-group'
import { cn } from '@portflow/design-system/lib/utils'

import { useFieldDisabled } from './field-disabled-context'
import { TextInput } from './field-input'
import { FieldInputGroup } from './field-input-group'

/** Whether the password is readable, and its setter. */
type PasswordState = { shown: boolean; setShown: (shown: boolean) => void }

const PasswordContext = createContext<PasswordState | null>(null)

function usePassword(part: string): PasswordState {
  const state = use(PasswordContext)
  if (state === null) {
    throw new Error(`A <field.${part}> is rendered outside its <field.PasswordGroup>`)
  }

  return state
}

/** `defaultShown` shows the password on the first render (a story holds it shown). */
type FieldPasswordGroupProps = ComponentProps<typeof FieldInputGroup> & { defaultShown?: boolean }

/**
 * A password the user can show, bound to the field, in an input group: its value is the
 * text the user types, hidden at first. The caller composes its two parts inside:
 * `field.PasswordInput`, then `field.PasswordToggle`.
 */
export function FieldPasswordGroup({ defaultShown = false, ...props }: FieldPasswordGroupProps) {
  const [shown, setShown] = useState(defaultShown)

  return (
    <PasswordContext value={{ shown, setShown }}>
      <FieldInputGroup {...props} />
    </PasswordContext>
  )
}

/** Its field disables it, and its button with it: it has no `disabled` of its own. */
type FieldPasswordInputProps = Omit<ComponentProps<typeof TextInput>, 'type' | 'disabled'>

/**
 * The input of the password: dots while it is hidden, a text while it is shown. The screen
 * gives its `autoComplete` (`current-password`, `new-password`). Shown, the browser still
 * treats it as a password: it neither checks its spelling, which may send it to a server,
 * nor corrects it. The reveal button Edge adds to a password is hidden: ours is the one.
 */
export function FieldPasswordInput({ className, ...props }: FieldPasswordInputProps) {
  const { shown } = usePassword('PasswordInput')

  return (
    <TextInput
      type={shown ? 'text' : 'password'}
      spellCheck={false}
      autoCapitalize="none"
      autoCorrect="off"
      className={cn('[&::-ms-reveal]:hidden', className)}
      {...props}
    />
  )
}

type FieldPasswordToggleProps = Omit<
  ComponentProps<typeof InputGroupButton>,
  'aria-label' | 'children' | 'disabled' | 'onClick' | 'onMouseDown'
> & {
  /** The name of the button while the password is hidden: what pressing it does. */
  showLabel: string
  /** Its name while the password is shown. */
  hideLabel: string
}

/**
 * The button that shows the password, then hides it again, at the end of the input. Its
 * name, given by the screen, and its icon say what it will do; it has no pressed state
 * beside them. It changes neither the value nor the error, and sends nothing. It works on
 * a read-only password; a disabled field disables it.
 */
export function FieldPasswordToggle({ showLabel, hideLabel, ...props }: FieldPasswordToggleProps) {
  const { shown, setShown } = usePassword('PasswordToggle')
  const disabled = useFieldDisabled()

  return (
    <InputGroupAddon align="inline-end">
      <InputGroupButton
        aria-label={shown ? hideLabel : showLabel}
        disabled={disabled}
        onMouseDown={(event) => {
          // The mouse leaves the focus where it is: the user goes on typing, and the keyboard
          // of a phone stays open.
          event.preventDefault()
        }}
        onClick={() => setShown(!shown)}
        {...props}
      >
        {shown ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
      </InputGroupButton>
    </InputGroupAddon>
  )
}
