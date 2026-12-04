/* eslint-disable import/no-anonymous-default-export */
import getConfig from "next/config";

export default {
  /* examples */
  exampleDotCom: () => "https://www.example.com/",
  exampleWithEnvVars: () => `https://${process.env.NEXT_PUBLIC_API_URL}/some-url-here`,

  exampleWith: (param1: string, param2: string) => `https://www.example.com?param=${param1}&extraParam=${param2}`,

  exampleCoditionalRoutes: ({
    param1,
    param2,
    param3,
    isBooleanFlag = true
  }: {
    param1: string;
    param2: string;
    param3: string;
    isBooleanFlag: boolean;
  }) => {
    const { publicRuntimeConfig } = getConfig();

    const queryParams = [];

    if (param3) {
      queryParams.push(`param3=${param3}`);
    }

    if (param1 && isBooleanFlag) {
      queryParams?.push(`param1=${param1}`);
      queryParams?.push(`param2=${param2}`);
    }

    const queryString = queryParams.length > 0 ? queryParams.join("&") : "";

    return `${publicRuntimeConfig.SOME_ENV_VAR || "example.com"}${isBooleanFlag ? `/some-url` : `/fallback-url`}?${queryString}`;
  }
};
