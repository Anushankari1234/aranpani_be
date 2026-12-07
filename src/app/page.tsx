import { TodoApp } from '@/components/todo-app';
import { taskService } from '@/lib/task-service';

export default function Home() {
  const tasks = taskService.list();
  return <TodoApp initialTasks={tasks} />;
}
