import Button from "@/components/shared/Button/Button";
import Loading from "@/components/shared/Loading/Loading";
import { useAddTodoMutation } from "@/services/TodosService";
import { useGlobal } from "@/slices/GlobalSlice";
import { classNames } from "@/utils/classNames";
import { KeyboardEvent, useCallback, useState } from "react";

const AddTodo = () => {
  const [isActive, setIsActive] = useState(false);
  const autoFocus = useCallback(
    (el: HTMLInputElement): void | null => (el ? el.focus() : null),
    []
  );
  const [addTodo, { isLoading: isAdding }] = useAddTodoMutation();
  const { darkMode } = useGlobal();

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e?.code === "Enter") {
      addTodo({ title: e.currentTarget?.value, completed: false });
      setIsActive(false);
    }
  };

  return (
    <div className="mt-4 cursor-pointer text-center text-lg">
      {isActive ? (
        <input
          className={classNames(
            "border-1 border-gray-300 text-gray-400 w-full rounded border bg-transparent px-4 py-2 outline-0",
            darkMode ? "text-white" : "text-black"
          )}
          ref={autoFocus}
          onKeyDown={handleKeyDown}
          onBlur={() => setIsActive(false)}
          type="text"
        />
      ) : (
        <>
          {isAdding && <Loading />}
          <Button
            label="Add a new Todo"
            variant="primary"
            onClick={() => setIsActive(!isActive)}
          />
        </>
      )}
    </div>
  );
};

export default AddTodo;
