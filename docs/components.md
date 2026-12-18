# UI components

Import these Astro components from `src/components/ui/`. Structural header, navigation, and footer components live in `src/components/layout/`.

| Component     | Props and composition                                                                                                                                                                                                                  |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`      | Native button attributes. `variant` accepts `primary` (default), `secondary`, `outline`, `ghost`, or `destructive`. `size` accepts `sm`, `default`, or `lg`. Use `fullWidth` for a block-width action. The default `type` is `button`. |
| `Card`        | Native div attributes, a default content slot, and optional `header` and `footer` slots. Put actions inside the card using links or buttons.                                                                                           |
| `Badge`       | Native span attributes. `variant` accepts `default`, `secondary`, `success`, `warning`, `destructive`, or `outline`. Provide visible text that states the status.                                                                      |
| `Input`       | Native input attributes. Defaults to `type="text"`.                                                                                                                                                                                    |
| `Textarea`    | Native textarea attributes, with `value` for initial text. Defaults to four rows.                                                                                                                                                      |
| `Select`      | Native select attributes and a slot for `option` or `optgroup` markup. Set initial selections with native `selected` attributes.                                                                                                       |
| `Checkbox`    | Native checkbox attributes such as `checked`, `required`, `disabled`, and `value`.                                                                                                                                                     |
| `RadioGroup`  | A native fieldset with a legend. Supply `name`, `options` as `{ label, value, disabled? }[]`, and an optional initial `value`. Use unique option values. `required` applies to the group, and `disabled` disables all its radios.      |
| `Container`   | A default slot and optional `class` for a shared width and responsive gutters.                                                                                                                                                         |
| `ThemeToggle` | The header's existing Light, Dark, and System control.                                                                                                                                                                                 |

## Composition

```astro
---
import Badge from '../components/ui/Badge.astro';
import Button from '../components/ui/Button.astro';
import Card from '../components/ui/Card.astro';
---

<Card>
  <h2 slot="header">Publication</h2>
  <Badge variant="success">Published</Badge>
  <Button slot="footer" variant="outline" type="button">
    Edit publication
  </Button>
</Card>
```

## Forms

Give each field a unique `id`, a visible `label`, and a `name` for submission. The fields accept an optional `description` and `error`. An error message sets `aria-invalid` and is linked to the control along with any description. Extra `aria-describedby` references are preserved. Use native `required` and other constraint attributes for browser validation, and provide a readable error message when displaying an application error.

Use `label` on `RadioGroup` to render a fieldset legend. Its radio inputs share the group `name`, and each option supplies its own visible label. Test form controls with Tab, Space, and arrow keys in both themes when changing their styles or markup.

```astro
---
import Input from '../components/ui/Input.astro';
import Select from '../components/ui/Select.astro';
import RadioGroup from '../components/ui/RadioGroup.astro';
---

<Input
  id="display-name"
  name="displayName"
  label="Display name"
  autocomplete="nickname"
  required
/>
<Select id="language" name="language" label="Language">
  <option value="en" selected>
    English
  </option>
  <option value="id">Indonesian</option>
</Select>
<RadioGroup
  id="density"
  name="density"
  label="Display density"
  options={[
    { value: 'compact', label: 'Compact' },
    { value: 'comfortable', label: 'Comfortable' },
  ]}
  value="comfortable"
/>
```

## Adding a component

Start with the native element and its Astro `HTMLAttributes`. Extend the props for the smallest useful API and use slots for nested content. Reuse the theme's semantic color roles, spacing, and the global focus indicator. For new form controls, reuse the field conventions in `field-feedback.ts` and styles in `src/styles/controls.css`. Check the rendered markup with Vitest and verify keyboard use and contrast in both themes.
