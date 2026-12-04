import { NextApiRequest, NextApiResponse } from "next";
import { authors, publicationsExample } from "./mocks";

const PublicationsExampleApi = (req: NextApiRequest, res: NextApiResponse) => {
  const delay = Math.floor(Math.random() * 500 * (6 - 2)) + 1;

  return new Promise((resolve) => {
    setTimeout(() => {
      let items = publicationsExample.map((publication) => {
        const author = authors.find(
          (author) => author.id === publication.authorId
        );
        return { ...publication, author };
      });

      const {
        skip = "0",
        take = "20",
        sort = "desc",
        search = "",
        authorId = null
      } = req.query;

      const totalCount = items.length;
      const page = parseInt(skip.toString()) / parseInt(take.toString()) + 1;

      // items = items.sort((a, b) => moment(a.date).unix() - moment(b.date).unix());

      items = items.filter((i) =>
        i.title.toLowerCase().includes(search.toString().toLowerCase())
      );

      if (sort === "desc") items.reverse();

      if (authorId)
        items = items.filter(
          (item) => item.authorId === parseInt(authorId.toString())
        );

      const pages = Math.ceil(items.length / parseInt(take.toString()));

      items = items.slice(
        parseInt(skip.toString()),
        parseInt(skip.toString()) + parseInt(take.toString())
      );

      res.json({ items, page, pages, totalCount });

      res.status(200).end();

      resolve({});
    }, delay);
  });
};

export default PublicationsExampleApi;
