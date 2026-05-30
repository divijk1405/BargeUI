import type { Preview } from '@storybook/react';
import { ThemeProvider } from '../src/theme/ThemeProvider';
import type { Theme } from '../src/theme/ThemeContext';

/** Theme selectable from the Storybook toolbar (drives the ThemeProvider). */
export const globalTypes = {
  theme: {
    description: 'Global theme for components',
    defaultValue: 'light',
    toolbar: {
      title: 'Theme',
      icon: 'paintbrush',
      items: [
        { value: 'light', title: 'Light', icon: 'sun' },
        { value: 'dark', title: 'Dark', icon: 'moon' },
      ],
      dynamicTitle: true,
    },
  },
};

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    // We theme via ThemeProvider tokens, so the backgrounds addon is redundant.
    backgrounds: { disable: true },
    a11y: {
      // Surface violations in the panel; do not silently pass.
      config: {},
      options: {},
    },
    viewport: {
      viewports: {
        mobile: {
          name: 'Mobile (375)',
          styles: { width: '375px', height: '720px' },
          type: 'mobile',
        },
        tablet: {
          name: 'Tablet (768)',
          styles: { width: '768px', height: '1024px' },
          type: 'tablet',
        },
        desktop: {
          name: 'Desktop (1280)',
          styles: { width: '1280px', height: '800px' },
          type: 'desktop',
        },
      },
    },
  },
  decorators: [
    (Story, context) => {
      const theme = (context.globals.theme as Theme) ?? 'light';
      return (
        <ThemeProvider theme={theme}>
          <div
            style={{
              background: 'var(--bui-color-background)',
              color: 'var(--bui-color-foreground)',
              fontFamily: 'var(--bui-font-sans)',
              padding: 'var(--bui-space-6)',
              minHeight: '100vh',
              boxSizing: 'border-box',
            }}
          >
            <Story />
          </div>
        </ThemeProvider>
      );
    },
  ],
};

export default preview;
