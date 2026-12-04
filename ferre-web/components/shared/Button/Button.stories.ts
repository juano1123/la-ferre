import { Meta, StoryObj } from "@storybook/react";
import Button from "./Button";

export default {
  title: "Button",
  tags: ["autodocs"],
  component: Button
} as Meta;

export const Primary: StoryObj<typeof Button> = {
  args: {
    variant: "primary",
    label: "Example Button"
  }
};

export const Secondary: StoryObj<typeof Button> = {
  args: {
    variant: "secondary",
    label: "Example Button"
  }
};

export const Success: StoryObj<typeof Button> = {
  args: {
    variant: "success",
    label: "Example Button"
  }
};

export const Link: StoryObj<typeof Button> = {
  args: {
    variant: "link",
    label: "Ferre Web",
    href: "https://example.com"
  }
};
