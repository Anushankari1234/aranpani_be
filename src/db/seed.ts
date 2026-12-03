import { db } from './index';
import { todos } from './schema';

const now = new Date();

db.insert(todos)
  .values([
    {
      title: 'Plan the most important thing for today',
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    { title: 'Clear one small piece of admin', completed: false, createdAt: now, updatedAt: now },
    {
      title: 'Write down what went well this week',
      completed: true,
      createdAt: now,
      updatedAt: now,
    },
  ])
  .run();
