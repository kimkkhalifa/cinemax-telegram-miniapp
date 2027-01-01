import { db } from 'sdk';
import { desc, eq } from 'sdk/db';
import { movies, watchHistory } from '../schema.js';

export default async function (_input, ctx) {
  const userId = ctx.initData?.user?.id;
  if (!userId) return { movies: [] };

  const entries = await db.select().from(watchHistory)
    .where(eq(watchHistory.telegramId, userId))
    .orderBy(desc(watchHistory.updatedAt))
    .limit(30)
    .all();

  const results = [];
  for (const entry of entries) {
    const found = await db.select().from(movies)
      .where(eq(movies.id, entry.movieId))
      .limit(1)
      .all();
    if (found[0]?.published) results.push(found[0]);
  }
  return { movies: results };
}
