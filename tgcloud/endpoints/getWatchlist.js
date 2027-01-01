import { db } from 'sdk';
import { desc, eq } from 'sdk/db';
import { movies, watchlist } from '../schema.js';

export default async function (_input, ctx) {
  const userId = ctx.initData?.user?.id;
  if (!userId) return { movies: [] };

  const entries = await db.select().from(watchlist)
    .where(eq(watchlist.telegramId, userId))
    .orderBy(desc(watchlist.createdAt))
    .limit(100)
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
