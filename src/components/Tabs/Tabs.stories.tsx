import type { Meta, StoryObj } from '@storybook/react';
import { Tabs } from './Tabs';

const meta: Meta = {
  title: 'Components/Tabs',
  parameters: { layout: 'padded' },
};
export default meta;

type Story = StoryObj;

const panelStyle = { paddingTop: 'var(--bui-space-2)' };

export const Horizontal: Story = {
  render: () => (
    <Tabs.Root defaultValue="account" style={{ maxWidth: 480 }}>
      <Tabs.List aria-label="Account settings">
        <Tabs.Tab value="account">Account</Tabs.Tab>
        <Tabs.Tab value="password">Password</Tabs.Tab>
        <Tabs.Tab value="notifications">Notifications</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panels>
        <Tabs.Panel value="account" style={panelStyle}>
          Manage your account details and profile.
        </Tabs.Panel>
        <Tabs.Panel value="password" style={panelStyle}>
          Update your password and security settings.
        </Tabs.Panel>
        <Tabs.Panel value="notifications" style={panelStyle}>
          Choose how and when we contact you.
        </Tabs.Panel>
      </Tabs.Panels>
    </Tabs.Root>
  ),
};

export const Vertical: Story = {
  render: () => (
    <Tabs.Root defaultValue="general" orientation="vertical" style={{ maxWidth: 560 }}>
      <Tabs.List aria-label="Settings">
        <Tabs.Tab value="general">General</Tabs.Tab>
        <Tabs.Tab value="appearance">Appearance</Tabs.Tab>
        <Tabs.Tab value="advanced">Advanced</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panels>
        <Tabs.Panel value="general" style={panelStyle}>
          General settings.
        </Tabs.Panel>
        <Tabs.Panel value="appearance" style={panelStyle}>
          Appearance settings.
        </Tabs.Panel>
        <Tabs.Panel value="advanced" style={panelStyle}>
          Advanced settings.
        </Tabs.Panel>
      </Tabs.Panels>
    </Tabs.Root>
  ),
};

export const ManualActivation: Story = {
  render: () => (
    <Tabs.Root defaultValue="one" activationMode="manual" style={{ maxWidth: 480 }}>
      <Tabs.List aria-label="Manual tabs">
        <Tabs.Tab value="one">First</Tabs.Tab>
        <Tabs.Tab value="two">Second</Tabs.Tab>
        <Tabs.Tab value="three">Third</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panels>
        <Tabs.Panel value="one" style={panelStyle}>
          Arrow keys move focus; press Enter or Space to activate.
        </Tabs.Panel>
        <Tabs.Panel value="two" style={panelStyle}>
          Second panel.
        </Tabs.Panel>
        <Tabs.Panel value="three" style={panelStyle}>
          Third panel.
        </Tabs.Panel>
      </Tabs.Panels>
    </Tabs.Root>
  ),
};

const Dot = () => (
  <svg width="0.65em" height="0.65em" viewBox="0 0 8 8" aria-hidden="true">
    <circle cx="4" cy="4" r="4" fill="currentColor" />
  </svg>
);

export const WithIconsAndDisabled: Story = {
  render: () => (
    <Tabs.Root defaultValue="active" style={{ maxWidth: 480 }}>
      <Tabs.List aria-label="Status">
        <Tabs.Tab value="active">
          <Dot /> Active
        </Tabs.Tab>
        <Tabs.Tab value="archived">
          <Dot /> Archived
        </Tabs.Tab>
        <Tabs.Tab value="deleted" disabled>
          <Dot /> Deleted
        </Tabs.Tab>
      </Tabs.List>
      <Tabs.Panels>
        <Tabs.Panel value="active" style={panelStyle}>
          Active items.
        </Tabs.Panel>
        <Tabs.Panel value="archived" style={panelStyle}>
          Archived items.
        </Tabs.Panel>
        <Tabs.Panel value="deleted" style={panelStyle}>
          Deleted items.
        </Tabs.Panel>
      </Tabs.Panels>
    </Tabs.Root>
  ),
};
