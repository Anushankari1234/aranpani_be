import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { deleteTodo, updateTodo } from '@/lib/todos';

type RouteContext = { params: Promise<{ id: string }> };

function parseId(value: string): number | undefined {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : undefined;
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id: rawId } = await context.params;
  const id = parseId(rawId);

  if (!id) {
    return NextResponse.json({ error: 'That task does not exist.' }, { status: 404 });
  }

  try {
    const todo = updateTodo(id, await request.json());
    return todo
      ? NextResponse.json({ todo })
      : NextResponse.json({ error: 'That task does not exist.' }, { status: 404 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? 'Enter a valid task title.' },
        { status: 400 }
      );
    }

    console.error('Failed to update todo', error);
    return NextResponse.json({ error: 'Unable to update that task.' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id: rawId } = await context.params;
  const id = parseId(rawId);

  if (!id || !deleteTodo(id)) {
    return NextResponse.json({ error: 'That task does not exist.' }, { status: 404 });
  }

  return new NextResponse(null, { status: 204 });
}
