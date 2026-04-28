import type { Preview } from "@storybook/react";
import "../src/preview.css";

const preview: Preview = {
  parameters: {
    layout: "fullscreen",
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i
      }
    },
    backgrounds: {
      default: "wireops-dark",
      values: [
        {
          name: "wireops-dark",
          value: "#020617"
        }
      ]
    }
  }
};

export default preview;
