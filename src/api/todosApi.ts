import axios from "axios";
import type { Todo } from "../types";

const api = axios.create({
  baseURL: "https://jsonplaceholder.typicode.com",
});

export const fetchTodos = async (): Promise<Todo[]> => {
  const fetchPromise = api.get("/todos?_limit=10");

  const timeoutPromise = new Promise<{ data: Todo[] }>((resolve) => {
    setTimeout(() => resolve({ data: [] }), 2000);
  });

  const result = await Promise.race([fetchPromise, timeoutPromise]);

  return result.data;
};

export const addTodo = async (title: string): Promise<Todo> => {
  const res = await api.post("/todos", {
    title,
    completed: false,
  });
  return res.data;
};

export const deleteTodo = async (id: number) => {
  await api.delete(`/todos/${id}`);
  return id;
};

export const toggleComplete = async (todo: Todo): Promise<number> => {
  const res = await api.put(
    `https://jsonplaceholder.typicode.com/todos/${todo.id}`,
    { ...todo, completed: !todo.completed },
  );
  return res.data.id;
};
