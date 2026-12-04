import { Meta, StoryObj } from "@storybook/react";
import Divider from "./Divider";

export default {
  title: "Divider",
  tags: ["autodocs"],
  component: Divider
} as Meta;

export const Default: StoryObj<typeof Divider> = {
  args: {}
};
