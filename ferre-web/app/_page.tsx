"use client";

import { Button } from "@/components/shared";
import Divider from "@/components/shared/Divider/Divider";
import Head from "next/head";
import Link from "next/link";

const techItems = [
  {
    title: "Nextjs",
    url: "https://nextjs.org/docs/getting-started"
  },
  {
    title: "Redux Toolkit",
    url: "https://redux-toolkit.js.org/introduction/getting-started"
  },
  {
    title: "Redux Toolkit Query",
    url: "https://redux-toolkit.js.org/rtk-query/overview"
  },
  { title: "Tailwind CSS", url: "https://tailwindcss.com/" }
];

export default function Home() {
  return (
    <>
      <Head>
        <title>Ferre Web</title>
      </Head>

      <div className="m-auto flex w-3/4 flex-col p-4">
        <h1>Welcome to Ferre Web</h1>
        <p>
          Feel free to remove all the content in this page <b>(index.jsx)</b> to
          start working on your app.
        </p>
        <br />
        <Divider />
        <h3>Technologies used:</h3>
        <ul className="m-0 list-disc p-0">
          {techItems.map((item) => (
            <li key={item.title}>
              <p>
                <span className="mr-2">{item.title}</span>
                <Button label="docs" href={item.url} />
              </p>
            </li>
          ))}
        </ul>
        <br />
        <Divider />
        <h4>Example Pages:</h4>
        <div className="flex pb-4">
          <Link className="text-pink-400 mr-4 hover:underline" href={"/todos"}>
            Todos Page
          </Link>
          <Link className="text-pink-400 hover:underline" href={"/example"}>
            Example page using app directory
          </Link>
        </div>
      </div>
    </>
  );
}
