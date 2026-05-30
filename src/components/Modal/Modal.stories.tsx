import type { Meta, StoryObj } from '@storybook/react';
import { Modal } from './Modal';
import { Button } from '../Button';
import { Input } from '../Input';

const meta: Meta = {
  title: 'Components/Modal',
  parameters: { layout: 'centered' },
};
export default meta;

type Story = StoryObj;

export const Confirmation: Story = {
  render: () => (
    <Modal.Root>
      <Modal.Trigger asChild>
        <Button variant="destructive">Delete account</Button>
      </Modal.Trigger>
      <Modal.Content>
        <Modal.Header>Delete account?</Modal.Header>
        <Modal.Body>
          This action is permanent and cannot be undone. All of your data will be removed.
        </Modal.Body>
        <Modal.Footer>
          <Modal.Close asChild>
            <Button variant="ghost">Cancel</Button>
          </Modal.Close>
          <Modal.Close asChild>
            <Button variant="destructive">Delete</Button>
          </Modal.Close>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Root>
  ),
};

export const FormDialog: Story = {
  render: () => (
    <Modal.Root>
      <Modal.Trigger asChild>
        <Button>Edit profile</Button>
      </Modal.Trigger>
      <Modal.Content>
        <Modal.Header>Edit profile</Modal.Header>
        <Modal.Body>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bui-space-4)' }}>
            <Input label="Name" defaultValue="Ada Lovelace" />
            <Input label="Email" type="email" defaultValue="ada@example.com" />
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Modal.Close asChild>
            <Button variant="ghost">Cancel</Button>
          </Modal.Close>
          <Modal.Close asChild>
            <Button>Save changes</Button>
          </Modal.Close>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Root>
  ),
};

export const LongContent: Story = {
  render: () => (
    <Modal.Root>
      <Modal.Trigger asChild>
        <Button variant="outline">Read terms</Button>
      </Modal.Trigger>
      <Modal.Content>
        <Modal.Header>Terms of service</Modal.Header>
        <Modal.Body>
          {Array.from({ length: 20 }, (_, i) => (
            <p key={i} style={{ marginTop: i === 0 ? 0 : 'var(--bui-space-3)' }}>
              {i + 1}. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Body content scrolls
              independently while the header and footer stay pinned.
            </p>
          ))}
        </Modal.Body>
        <Modal.Footer>
          <Modal.Close asChild>
            <Button>I agree</Button>
          </Modal.Close>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Root>
  ),
};

export const Nested: Story = {
  render: () => (
    <Modal.Root>
      <Modal.Trigger asChild>
        <Button>Open first</Button>
      </Modal.Trigger>
      <Modal.Content>
        <Modal.Header>First dialog</Modal.Header>
        <Modal.Body>
          Opening a nested dialog traps focus in the topmost one and restores it on close.
          <div style={{ marginTop: 'var(--bui-space-4)' }}>
            <Modal.Root>
              <Modal.Trigger asChild>
                <Button variant="outline">Open second</Button>
              </Modal.Trigger>
              <Modal.Content>
                <Modal.Header>Second dialog</Modal.Header>
                <Modal.Body>This is the nested dialog.</Modal.Body>
                <Modal.Footer>
                  <Modal.Close asChild>
                    <Button>Close</Button>
                  </Modal.Close>
                </Modal.Footer>
              </Modal.Content>
            </Modal.Root>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Modal.Close asChild>
            <Button variant="ghost">Close</Button>
          </Modal.Close>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Root>
  ),
};
