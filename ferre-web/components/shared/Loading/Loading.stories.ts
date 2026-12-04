import { Meta, StoryObj } from "@storybook/react";
import Loading from "./Loading";

export default {
  title: "Loading",
  tags: ["autodocs"],
  component: Loading
} as Meta;

export const Default: StoryObj<typeof Loading> = {
  args: {
    color: "bg-slate-200"
  }
};
