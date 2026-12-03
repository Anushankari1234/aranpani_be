import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { createTodo, listTodos } from '@/lib/todos';

export function GET() {
  return NextResponse.json({ todos: listTodos() });
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const title =
      typeof body === 'object' && body !== null && 'title' in body ? body.title : undefined;

    if (typeof title !== 'string') {
      return NextResponse.json({ error: 'Enter a task title.' }, { status: 400 });
    }

    return NextResponse.json({ todo: createTodo(title) }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? 'Enter a valid task title.' },
        { status: 400 }
      );
    }

    console.error('Failed to create todo', error);
    return NextResponse.json({ error: 'Unable to create that task.' }, { status: 500 });
  }
}
