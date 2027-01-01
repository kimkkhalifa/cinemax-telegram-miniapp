import { db, EndpointError } from 'sdk';
import { and, eq } from 'sdk/db';
import { movies, watchlist } from '../schema.js';

export default async function (input, ctx) {
  const userId = ctx.initData?.user?.id;
  const movieId = Number(input?.movieId);
  if (!userId) throw new EndpointError('Open CINEMAX from Telegram to continue.');
  if (!Number.isSafeInteger(movieId) || movieId <= 0) throw new EndpointError('Invalid movie.');

  const movie = await db.select().from(movies)
    .where(eq(movies.id, movieId)).limit(1).all();
  if (!movie[0]?.published) throw new EndpointError('This movie is not available.');

  const existing = await db.select().from(watchlist)
    .where(and(eq(watchlist.telegramId, userId), eq(watchlist.movieId, movieId)))
    .limit(1).all();

  if (existing.length) {
    await db.delete(watchlist)
      .where(and(eq(watchlist.telegramId, userId), eq(watchlist.movieId, movieId)))
      .run();
    return { success: true, saved: false };
  }

  await db.insert(watchlist).values({ telegramId: userId, movieId })
    .onConflictDoNothing().run();
  return { success: true, saved: true };
}
