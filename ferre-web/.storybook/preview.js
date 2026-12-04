import "../styles/globals.css";

// replace with the name of your tailwind css file

/** @type { import('@storybook/react').Preview } */
const preview = {
  parameters: {
    actions: { argTypesRegex: "^on[A-Z].*" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/
      }
    },
    previewTabs: {
      "storybook/docs/panel": { index: -1 },
    },

  }
};

export default preview;
