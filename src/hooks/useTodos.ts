/* eslint-disable @typescript-eslint/no-explicit-any */
// src/hooks/useTodos.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addTodo,
  deleteTodo,
  fetchTodos,
  toggleComplete,
} from "../api/todosApi";
import type { Todo } from "../types";

export const useTodos = () => {
  return useQuery({
    queryKey: ["todos"],
    queryFn: fetchTodos,
    staleTime: 1000,
  });
};

export const useTodosFiltered = (filter: "all" | "completed" | "active") => {
  const { data } = useTodos();

  return {
    todos:
      data?.filter((t) => {
        if (filter === "all") return true;
        if (filter === "completed") return t.completed;
        if (filter === "active") return !t.completed;
        return true;
      }) || [],
  };
};

export const useAddTodo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addTodo,

    onMutate: async (title: string) => {
      await queryClient.cancelQueries({ queryKey: ["todos"] });

      const previousTodos = queryClient.getQueryData(["todos"]);

      queryClient.setQueryData(["todos"], (old: any) => [
        ...(old || []),
        { id: Date.now(), title, completed: false },
      ]);

      return { previousTodos };
    },

    onError: (_err, _title, context: any) => {
      if (context?.previousTodos) {
        queryClient.setQueryData(["todos"], context.previousTodos);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });
};

export const useDeleteTodo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTodo,

    onMutate: async (id: number) => {
      await queryClient.cancelQueries({ queryKey: ["todos"] });
      const prevTodos = queryClient.getQueryData(["todos"]);

      queryClient.setQueryData(["todos"], (old: any) =>
        old.filter((todo: any) => todo.id !== id),
      );

      return { prevTodos };
    },

    onError: (_err, _id, context: any) => {
      if (context?.previousTodos) {
        queryClient.setQueryData(["todos"], context.previousTodos);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });
};

export const useToggleTodo = () => {
  const queryClient = useQueryClient();

  return useMutation<
    number,
    Error,
    Todo,
    { previousTodos: Todo[] | undefined }
  >({
    mutationFn: toggleComplete,

    onMutate: async (todo: Todo) => {
      await queryClient.cancelQueries({ queryKey: ["todos"] });

      const previousTodos = queryClient.getQueryData<Todo[]>(["todos"]);

      queryClient.setQueryData<Todo[]>(["todos"], (old) =>
        old?.map((t) =>
          t.id === todo.id ? { ...t, completed: !t.completed } : t,
        ),
      );

      return { previousTodos };
    },

    onError: (_err, _todo, context) => {
      if (context?.previousTodos) {
        queryClient.setQueryData(["todos"], context.previousTodos);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });
};
