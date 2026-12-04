import { Author } from "@/types/Author";

export const dynamic = "force-dynamic";

async function getData() {
  const res = await fetch("http://localhost:3000/api/authors-example", {
    cache: "force-cache"
  });
  return res.json();
}

// This is an async Server Component
export default async function Page() {
  const data = await getData();

  return (
    <div>
      <h1>Example page using new app directory structure</h1>
      <p>
        This page uses
        <a
          className="text-pink-400"
          target="_blank"
          href="https://nextjs.org/blog/next-14#data-fetching"
        >
          the new data fetching features
        </a>
        of next-js
      </p>

      <p>Here is a list of Authors from pages/api/authors-example.ts</p>
      <ul>
        {data.map((author: Author) => (
          <li className="list-disc" key={author.id}>
            {author.name} -{" "}
            <span className="text-cyan-600">{author.email}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
