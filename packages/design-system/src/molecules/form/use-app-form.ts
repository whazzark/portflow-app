import { createFormHook } from '@tanstack/react-form'

import { CommandEmpty, CommandGroup, CommandSeparator } from '@portflow/design-system/atoms/command'
import {
  FieldContent,
  FieldGroup,
  FieldLegend,
  FieldTitle,
} from '@portflow/design-system/atoms/field'
import { FieldDivider } from '@portflow/design-system/atoms/field-divider'
import {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectValue,
} from '@portflow/design-system/atoms/select'

import { fieldContext, formContext } from './contexts'
import { Field } from './field'
import { FieldCheckbox, FieldCheckboxCard } from './field-checkbox'
import {
  FieldCombobox,
  FieldComboboxContent,
  FieldComboboxInput,
  FieldComboboxItem,
  FieldComboboxList,
  FieldComboboxTrigger,
  FieldComboboxValue,
  FieldMultiCombobox,
} from './field-combobox'
import {
  FieldDatePicker,
  FieldDatePickerCalendar,
  FieldDatePickerTrigger,
} from './field-date-picker'
import { FieldDescription } from './field-description'
import { FieldError } from './field-error'
import { NumberInput, TextInput, TimeInput } from './field-input'
import { FieldInputGroup, FieldUnit } from './field-input-group'
import { FieldLabel } from './field-label'
import { FieldPasswordGroup, FieldPasswordInput, FieldPasswordToggle } from './field-password'
import { FieldRadio, FieldRadioCard, FieldRadioGroup, FieldRadioItem } from './field-radio'
import { FieldSelect, FieldSelectTrigger } from './field-select'
import { FieldSet, FieldSetDescription } from './field-set'
import { TextArea } from './field-textarea'
import { Form } from './form'
import { SubmitButton } from './submit-button'
import { formValidationLogic } from './validation-logic'

// The forms of the app (ADR 0021): TanStack Form bound once to the atoms. Each part of
// a form is a file of this folder; this one assembles them.

const { useAppForm: useBaseAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    Field,
    Label: FieldLabel,
    Content: FieldContent,
    Title: FieldTitle,
    Description: FieldDescription,
    TextInput,
    NumberInput,
    TextArea,
    InputGroup: FieldInputGroup,
    Unit: FieldUnit,
    PasswordGroup: FieldPasswordGroup,
    PasswordInput: FieldPasswordInput,
    PasswordToggle: FieldPasswordToggle,
    DatePicker: FieldDatePicker,
    DatePickerTrigger: FieldDatePickerTrigger,
    DatePickerCalendar: FieldDatePickerCalendar,
    TimeInput,
    Checkbox: FieldCheckbox,
    CheckboxCard: FieldCheckboxCard,
    Select: FieldSelect,
    SelectTrigger: FieldSelectTrigger,
    // The parts of the select atom that need no binding, so that a screen imports no atom.
    SelectValue,
    SelectContent,
    SelectGroup,
    SelectLabel,
    SelectItem,
    SelectSeparator,
    Combobox: FieldCombobox,
    MultiCombobox: FieldMultiCombobox,
    ComboboxTrigger: FieldComboboxTrigger,
    ComboboxValue: FieldComboboxValue,
    ComboboxContent: FieldComboboxContent,
    ComboboxInput: FieldComboboxInput,
    ComboboxList: FieldComboboxList,
    ComboboxItem: FieldComboboxItem,
    // The parts of the command atom that need no binding, so that a screen imports no atom.
    ComboboxEmpty: CommandEmpty,
    ComboboxGroup: CommandGroup,
    ComboboxSeparator: CommandSeparator,
    RadioGroup: FieldRadioGroup,
    Radio: FieldRadio,
    RadioCard: FieldRadioCard,
    RadioItem: FieldRadioItem,
    Error: FieldError,
  },
  formComponents: {
    Form,
    FieldSet,
    Legend: FieldLegend,
    Description: FieldSetDescription,
    Group: FieldGroup,
    Separator: FieldDivider,
    SubmitButton,
  },
})

/**
 * The form of a screen: `form.AppForm`, `form.Form`, `form.AppField` with the field
 * family (`Field`, `Label`, `Content`, `Title`, `Description`, `TextInput`,
 * `NumberInput`, `InputGroup` around an input and its `Unit`, `PasswordGroup` around a
 * `PasswordInput` and its `PasswordToggle`, `TextArea`, `DatePicker` with its
 * `DatePickerTrigger` and `DatePickerCalendar`, `TimeInput`, `Checkbox` and its `CheckboxCard`,
 * `Select` with its `SelectTrigger`,
 * `SelectValue`, `SelectContent`, `SelectGroup`, `SelectLabel`, `SelectItem` and
 * `SelectSeparator`, `Combobox` (one value) or `MultiCombobox` (several) with its
 * `ComboboxTrigger`, `ComboboxValue`, `ComboboxContent`, `ComboboxInput`, `ComboboxList`,
 * `ComboboxEmpty`, `ComboboxGroup`, `ComboboxItem` and `ComboboxSeparator`, `RadioGroup`
 * with its `Radio` or `RadioCard` choices and their `RadioItem`, `Error`), the layout of the
 * form (`form.FieldSet`, `form.Legend`, `form.Description`, `form.Group`,
 * `form.Separator`), `form.SubmitButton`. Each part composes its atom: a select or a
 * choice takes the parts of its atom inside, all from this family: a screen imports no
 * atom for its form.
 * Its schema goes in `validators.onDynamic`; when it runs is decided here, never by a
 * screen. Submitting always runs it (`canSubmitWhenInvalid`): by default, TanStack Form
 * refuses a first submission while any field has an error, without checking the values
 * again, and the fields not checked since would show no error.
 */
export const useAppForm: typeof useBaseAppForm = (options) =>
  useBaseAppForm({
    ...options,
    validationLogic: formValidationLogic,
    canSubmitWhenInvalid: true,
  })
