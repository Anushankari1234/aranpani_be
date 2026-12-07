import 'dotenv/config';
import { db } from './index';
import { tasks } from './schema';

const now = new Date();

db.insert(tasks)
  .values([
    { title: 'Plan the week ahead', completed: false, createdAt: now, updatedAt: now },
    { title: 'Reply to the project update', completed: false, createdAt: now, updatedAt: now },
    { title: 'Review notes from yesterday', completed: true, createdAt: now, updatedAt: now },
  ])
  .run();

console.log('Seeded 3 example tasks.');
