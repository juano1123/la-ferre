import AuthorsExampleApi from "../../pages/api/authors-example";
import PublicationsExampleApi from "../../pages/api/publications-example";

describe("AuthorsExampleApi", () => {
  it("should return an array of authors", async () => {
    const req = {};
    const res = {
      json: jest.fn(),
      status: jest.fn(() => res),
      end: jest.fn()
    };

    await AuthorsExampleApi(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([
      { id: 1, name: "Chris Froome", email: "cf@mail.com" },
      { id: 2, name: "Julian Alaphilippe", email: "ja@mail.com" },
      { id: 3, name: "Egan Bernal", email: "eb@mail.com" },
      { id: 4, name: "Federico Moreira", email: "fm@mail.com" },
      { id: 5, name: "Johan Sebastian Mastropiero", email: "jsm@mail.com" },
      { id: 9, name: "Osvaldo Pugliese", email: "op@mail.com" },
      { id: 6, name: "Astor Piazzolla", email: "ap@mail.com" },
      { id: 7, name: "Marco Pantani", email: "mp@mail.com" },
      { id: 12, name: "Alejandro Valverde", email: "av@mail.com" },
      { id: 13, name: "Miguel Indurain", email: "mi@mail.com" }
    ]);
    expect(res.end).toHaveBeenCalled();
  });
});

describe("PublicationsExampleApi", () => {
  it("should return paginated publications with authors", async () => {
    const req = {
      query: {
        skip: "0",
        take: "5",
        sort: "desc",
        search: "",
        authorId: null
      }
    };

    const res = {
      json: jest.fn(),
      status: jest.fn(() => res),
      end: jest.fn()
    };

    await PublicationsExampleApi(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalled();
    const responseBody = res.json.mock.calls[0][0];
    expect(responseBody).toHaveProperty("items");
    expect(responseBody).toHaveProperty("page");
    expect(responseBody).toHaveProperty("pages");
    expect(responseBody).toHaveProperty("totalCount");
    expect(responseBody.items).toHaveLength(5);

    req.query.authorId = "1";
    await PublicationsExampleApi(req, res);
    const filteredResponseBody = res.json.mock.calls[1][0];
    const filteredItems = filteredResponseBody.items;
    expect(filteredItems.every((item) => item.authorId === 1)).toBe(true);
  });
});
