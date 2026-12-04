import { NextApiRequest, NextApiResponse } from "next";
import { authorsExample } from "./mocks";

const AuthorsExampleApi = (_: NextApiRequest, res: NextApiResponse) => {
  const delay = Math.floor(Math.random() * 500 * (6 - 2)) + 1;

  return new Promise((resolve) => {
    setTimeout(() => {
      res.json(authorsExample);
      res.status(200).end();
      resolve({});
    }, delay);
  });
};

export default AuthorsExampleApi;
