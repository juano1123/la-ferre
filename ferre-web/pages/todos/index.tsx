import Todos from "@/components/Todos/Todos";
import Loading from "@/components/shared/Loading/Loading";
import { useGetTodosQuery } from "@/services/TodosService";

export default function TodosPage(): JSX.Element {
  const { data = [], isLoading } = useGetTodosQuery({});

  return (
    <div className="m-auto flex w-3/4 p-4">
      {isLoading ? <Loading /> : <Todos todos={data} />}
    </div>
  );
}
