import { db } from 'sdk';
import { EndpointError } from 'sdk';
import { watchHistory } from '../schema.js';

export default async function (input, ctx) {
  const userId = ctx.initData?.user?.id;
  const movieId = Number(input?.movieId);
  if (!userId) throw new EndpointError('Open CINEMAX from Telegram to continue.');
  if (!Number.isSafeInteger(movieId) || movieId <= 0) throw new EndpointError('Invalid movie.');

  await db.insert(watchHistory).values({
    telegramId: userId,
    movieId,
    playbackPosition: 0,
    updatedAt: new Date(),
  }).onConflictDoUpdate({
    target: [watchHistory.telegramId, watchHistory.movieId],
    set: { updatedAt: new Date() },
  }).run();

  return { success: true };
}
