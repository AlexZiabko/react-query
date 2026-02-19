import { useState } from "react";
import {
  useAddTodo,
  useDeleteTodo,
  useTodos,
  useTodosFiltered,
  useToggleTodo,
} from "../hooks/useTodos";

export const TodosPage = () => {
  const [filter, setFilter] = useState<"all" | "completed" | "active">("all");
  const { isLoading, error, refetch, isFetching } = useTodos();
  const filteredTodos = useTodosFiltered(filter);
  const addTodo = useAddTodo();
  const deleteTodo = useDeleteTodo();

  const toggleTodo = useToggleTodo();
  const [title, setTitle] = useState("");

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Error :(</p>;

  console.log(isFetching);

  return (
    <div>
      <h1>Tasks Hub</h1>

      <input value={title} onChange={(e) => setTitle(e.target.value)} />
      <button
        onClick={() => {
          console.log("Add", title);
          addTodo.mutate(title);
        }}
      >
        Add
      </button>
      <button onClick={() => refetch()}>Refetch</button>

      <ul>
        {filteredTodos.todos?.map((todo) => (
          <li key={todo.id} onClick={() => toggleTodo.mutate(todo)}>
            {todo.completed && "✅ "}
            {todo.title}

            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteTodo.mutate(todo.id);
              }}
            >
              ❌
            </button>
          </li>
        ))}
      </ul>
      <button onClick={() => setFilter("all")}>All</button>
      <button onClick={() => setFilter("completed")}>Completed</button>
      <button onClick={() => setFilter("active")}>Active</button>
    </div>
  );
};
