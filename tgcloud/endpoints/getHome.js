import { db } from 'sdk';
import { desc, eq } from 'sdk/db';
import { movies, users } from '../schema.js';

export default async function (_input, ctx) {
  const user = ctx.initData?.user;
  if (!user?.id) return { movies: [], user: null };

  await db.insert(users).values({
    telegramId: user.id,
    firstName: user.first_name ?? 'Movie Lover',
    username: user.username ?? null,
  }).onConflictDoUpdate({
    target: users.telegramId,
    set: {
      firstName: user.first_name ?? 'Movie Lover',
      username: user.username ?? null,
    },
  }).run();

  await db.insert(movies).values({
    title: 'News Comedy 😂😂 Part 1',
    slug: 'news-comedy-part-1',
    description: 'CINEMAX test video.',
    releaseYear: 2026,
    genre: 'Test',
    djName: 'Test',
    quality: 'Test',
    fileSize: 3480,
    streamKey: 'movies/News comedy 😂😂part 1.mp4',
    downloadKey: 'movies/News comedy 😂😂part 1.mp4',
    published: true,
  }).onConflictDoNothing().run();

  const catalogue = await db.select().from(movies)
    .where(eq(movies.published, true))
    .orderBy(desc(movies.createdAt))
    .limit(30)
    .all();

  return {
    user: { id: user.id, firstName: user.first_name ?? 'Movie Lover' },
    movies: catalogue,
  };
}
