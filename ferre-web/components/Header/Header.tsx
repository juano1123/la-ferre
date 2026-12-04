import appRoutes from "@/routes/appRoutes";
import { classNames } from "@/utils/classNames";
import { useTheme } from "next-themes";
import Link from "next/link";
import { Moon } from "react-feather";

const Header = () => {
  const { theme, setTheme } = useTheme();
  const isDarkMode = theme === "dark";

  return (
    <div
      className="sticky top-0 z-50 m-auto flex justify-between border-b border-neutral-300 bg-white px-5 py-4"
      data-testid="header"
    >
      <Link
        href={appRoutes.rootPath()}
        className="text-2xl font-semibold leading-10 tracking-[-3%] text-neutral-700 md:text-4xl"
      >
        Ferre Web
      </Link>

      <button
        className={classNames(
          "flex h-[40px] w-[40px] cursor-pointer items-center justify-center rounded-full border-none text-center",
          isDarkMode ? "bg-white" : "bg-neutral-600"
        )}
        data-testid="toggle-theme"
        onClick={() => setTheme(isDarkMode ? "light" : "dark")}
      >
        <Moon size={20} color={isDarkMode ? "black" : "white"}></Moon>
      </button>
    </div>
  );
};

export default Header;
