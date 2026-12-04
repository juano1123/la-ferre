import Loading from "@/components/shared/Loading/Loading";
import {
  useDeleteTodoMutation,
  useUpdateTodoMutation
} from "@/services/TodosService";
import { Todo } from "@/types/Todo";
import { classNames } from "@/utils/classNames";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Check, Trash } from "react-feather";
import Swal from "sweetalert2";

interface Props {
  item: Todo;
}

const TodoItem = ({ item = { title: "", completed: false } }: Props) => {
  const [updateTodo, { isLoading: isUpdating, isError: errorUpdating }] =
    useUpdateTodoMutation();
  const [deleteTodo, { isLoading: isDeleting }] = useDeleteTodoMutation();
  const [isCompleted, setIsCompleted] = useState(item.completed);
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";

  function handleToggle() {
    if (isUpdating || isDeleting) return;

    setIsCompleted(!item.completed);
    updateTodo({ ...item, completed: !item.completed });
  }

  const handleDeleteTodo = async (item: Todo) => {
    await deleteTodo(item);
  };

  useEffect(() => {
    if (errorUpdating) {
      setIsCompleted(!item.completed);
    }
  }, [errorUpdating, item.completed]);

  return (
    <div
      className={classNames(
        "mt-1 grid grid-cols-[30px_auto_30px] items-center gap-1 rounded border bg-white p-4 transition-all duration-75",
        isDarkMode ? "border-gray-700 text-black" : "border-gray-300",
        isCompleted ? "line-through opacity-70" : "decoration-0"
      )}
      data-testid={item.title}
    >
      <button
        className="border-gray-700 h-[30px] w-[30px] cursor-pointer rounded-full border pl-1 pt-1 transition-all duration-300"
        role="checkbox"
        aria-checked={isCompleted}
        onClick={handleToggle}
      >
        {isCompleted && <Check size="22px" />}
      </button>
      <h4 className="m-0 overflow-hidden overflow-ellipsis whitespace-nowrap p-0 text-lg">
        {item.title}
      </h4>
      {isDeleting ? (
        <Loading />
      ) : (
        <Trash
          data-testid={`deleteBtn${item.title}`}
          onClick={() => {
            Swal.fire({
              title: "Are you sure?",
              icon: "warning",
              showCancelButton: true,
              confirmButtonColor: "#3085d6",
              cancelButtonColor: "#d33",
              confirmButtonText: "Yes, delete it!"
            }).then((result) => {
              if (result.isConfirmed) {
                handleDeleteTodo(item);
              }
            });
          }}
          color="red"
        />
      )}
    </div>
  );
};

export default TodoItem;
