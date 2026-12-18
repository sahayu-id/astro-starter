import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, expect, test } from 'vitest';

import Badge from '../src/components/ui/Badge.astro';
import Button from '../src/components/ui/Button.astro';
import Card from '../src/components/ui/Card.astro';
import Checkbox from '../src/components/ui/Checkbox.astro';
import Input from '../src/components/ui/Input.astro';
import RadioGroup from '../src/components/ui/RadioGroup.astro';
import Select from '../src/components/ui/Select.astro';
import Textarea from '../src/components/ui/Textarea.astro';

let container: Awaited<ReturnType<typeof AstroContainer.create>>;

beforeAll(async () => {
  container = await AstroContainer.create();
});

test.each(['primary', 'secondary', 'outline', 'ghost', 'destructive'])(
  'renders the %s button variant and forwards native attributes',
  async (variant) => {
    const html = await container.renderToString(Button, {
      props: {
        variant,
        type: 'submit',
        name: 'intent',
        value: 'save',
        form: 'settings',
      },
      slots: { default: 'Save changes' },
    });

    expect(html).toMatch(/<button\b[^>]*>\s*Save changes\s*<\/button>/);
    for (const attribute of [
      `data-variant="${variant}"`,
      'type="submit"',
      'name="intent"',
      'value="save"',
      'form="settings"',
    ])
      expect(html).toContain(attribute);
  },
);

test('uses a non-submitting button default and honors native disabled', async () => {
  const html = await container.renderToString(Button, {
    props: { disabled: true },
    slots: { default: 'Unavailable' },
  });
  expect(html).toMatch(/<button\b[^>]*\sdisabled(?=\s|>)/);
  expect(html).toContain('type="button"');
  expect(html).not.toContain('aria-disabled');
});

test('composes card header, body, and footer in order', async () => {
  const html = await container.renderToString(Card, {
    props: { id: 'settings-card' },
    slots: {
      header: '<h2>Settings</h2>',
      default: '<p>General preferences</p>',
      footer: '<a href="/help/">Get help</a>',
    },
  });
  expect(html).toContain('id="settings-card"');
  expect(html).toMatch(
    /<h2>Settings<\/h2>[\s\S]*<p>General preferences<\/p>[\s\S]*<a href="\/help\/">Get help<\/a>/,
  );
});

test.each([
  'default',
  'secondary',
  'success',
  'warning',
  'destructive',
  'outline',
])('renders the %s badge with its visible text', async (variant) => {
  const html = await container.renderToString(Badge, {
    props: { variant },
    slots: { default: 'Review pending' },
  });
  expect(html).toMatch(/<span\b[^>]*>\s*Review pending\s*<\/span>/);
  expect(html).toContain(`data-variant="${variant}"`);
  expect(html).not.toContain('role=');
});

test('associates an input label, hint, error, and caller-provided description', async () => {
  const html = await container.renderToString(Input, {
    props: {
      id: 'email',
      label: 'Email',
      type: 'email',
      name: 'email',
      required: true,
      autocomplete: 'email',
      description: 'Use your work address.',
      error: 'Enter a valid email address.',
      'aria-describedby': 'privacy',
    },
  });

  expect(html).toMatch(/<label for="email"[^>]*>\s*Email\s*<\/label>/);
  expect(html).toMatch(/<input\b[^>]*\sid="email"/);
  expect(html).toMatch(/<input\b[^>]*\srequired(?=\s|\/?>)/);
  expect(html).toContain('autocomplete="email"');
  expect(html).toContain('type="email"');
  expect(html).toContain(
    'aria-describedby="privacy email-description email-error"',
  );
  expect(html).toContain('aria-invalid="true"');
  expect(html).toMatch(
    /id="email-error"[^>]*>\s*Enter a valid email address\./,
  );
});

test('renders a labeled textarea with native attributes and escaped initial text', async () => {
  const html = await container.renderToString(Textarea, {
    props: {
      id: 'summary',
      label: 'Summary',
      name: 'summary',
      rows: 6,
      maxlength: 80,
      value: '\n<draft>',
    },
  });

  expect(html).toMatch(/<label for="summary"[^>]*>\s*Summary\s*<\/label>/);
  expect(html).toMatch(
    /<textarea\b[^>]*\sid="summary"[^>]*>\n\n(?:&lt;draft&gt;|&#60;draft&#62;)<\/textarea>/,
  );
  expect(html).toContain('rows="6"');
  expect(html).toContain('maxlength="80"');
});

test('renders labeled native select options with the caller-selected value', async () => {
  const html = await container.renderToString(Select, {
    props: { id: 'region', label: 'Region', name: 'region' },
    slots: {
      default:
        '<optgroup label="Asia"><option value="sg">Singapore</option><option value="id" selected>Indonesia</option></optgroup>',
    },
  });

  expect(html).toMatch(/<label for="region"[^>]*>\s*Region\s*<\/label>/);
  expect(html).toMatch(/<select\b[^>]*\sid="region"/);
  expect(html).toContain(
    '<optgroup label="Asia"><option value="sg">Singapore</option><option value="id" selected>Indonesia</option></optgroup>',
  );
});

test('renders a labeled native checkbox with the checked state', async () => {
  const html = await container.renderToString(Checkbox, {
    props: {
      id: 'updates',
      label: 'Product updates',
      name: 'updates',
      value: 'yes',
      checked: true,
    },
  });

  expect(html).toMatch(
    /<label for="updates"[^>]*>\s*Product updates\s*<\/label>/,
  );
  expect(html).toMatch(/<input\b[^>]*\schecked(?=\s|\/?>)/);
  expect(html).toContain('type="checkbox"');
  expect(html).toContain('value="yes"');
});

test('groups radios by name, exposes a legend, and selects one value', async () => {
  const html = await container.renderToString(RadioGroup, {
    props: {
      id: 'delivery',
      label: 'Delivery',
      name: 'speed',
      form: 'settings',
      required: true,
      options: [
        { label: 'Standard', value: 'standard' },
        { label: 'Express', value: 'express', disabled: true },
      ],
      value: 'standard',
    },
  });

  expect(html).toMatch(
    /<fieldset\b[^>]*>[\s\S]*<legend\b[^>]*>\s*Delivery\s*<\/legend>/,
  );
  expect(html).toContain('<label for="delivery-option-1">Standard</label>');
  expect(html).toContain('<label for="delivery-option-2">Express</label>');
  const inputs = html.match(/<input\b[^>]*>/g) ?? [];
  expect(inputs).toHaveLength(2);
  for (const input of inputs) {
    expect(input).toContain('type="radio"');
    expect(input).toContain('name="speed"');
    expect(input).toContain('form="settings"');
    expect(input).toMatch(/\srequired(?=\s|\/?>)/);
  }
  expect(inputs[0]).toMatch(/value="standard"[^>]*\schecked(?=\s|\/?>)/);
  expect(inputs[1]).not.toMatch(/\schecked(?=\s|\/?>)/);
  expect(inputs[1]).toMatch(/\sdisabled(?=\s|\/?>)/);
});

test.each([
  [Input, 'input'],
  [Textarea, 'textarea'],
  [Select, 'select'],
  [Checkbox, 'input'],
  [RadioGroup, 'fieldset'],
] as const)(
  'exposes native disabled and author-supplied invalid state on %s',
  async (component, tag) => {
    const html = await container.renderToString(component, {
      props: {
        id: 'example',
        label: 'Example',
        name: 'example',
        disabled: true,
        'aria-invalid': true,
        options: [{ label: 'One', value: 'one' }],
      },
    });
    const element = html.match(new RegExp(`<${tag}\\b[^>]*>`))?.[0];

    expect(element).toMatch(/\sdisabled(?=\s|\/?>)/);
    expect(element).toContain('aria-invalid="true"');
    expect(element).not.toContain('aria-disabled');
  },
);
