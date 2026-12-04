// eslint-disable-next-line @typescript-eslint/no-var-requires
const { createSecureHeaders } = require("next-secure-headers");

module.exports = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**"
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '**',
      },
    ]
  },
  async headers() {
    return [{ source: "/(.*)", headers: createSecureHeaders() }]; // check default enabled headers here: https://github.com/jagaapple/next-secure-headers#rules
  }
};
