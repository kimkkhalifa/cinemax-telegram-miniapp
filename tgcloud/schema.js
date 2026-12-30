import { table, integer, text, boolean, index, uniqueIndex, sql } from 'sdk/db';

export const users = table('users', {
  telegramId: integer('telegram_id').primaryKey(),
  firstName: text('first_name').notNull(),
  username: text('username'),
  joinedAt: integer('joined_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
  lastActive: integer('last_active', { mode: 'timestamp' }).default(sql`(unixepoch())`),
});

export const movies = table('movies', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  posterKey: text('poster_key'),
  backdropKey: text('backdrop_key'),
  releaseYear: integer('release_year'),
  genre: text('genre'),
  djName: text('dj_name'),
  quality: text('quality'),
  fileSize: integer('file_size'),
  streamKey: text('stream_key'),
  downloadKey: text('download_key'),
  featured: boolean('featured').default(false),
  trending: boolean('trending').default(false),
  published: boolean('published').default(false),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
}, (t) => ({
  publishedIdx: index('idx_movies_published').on(t.published),
  featuredIdx: index('idx_movies_featured').on(t.featured),
  trendingIdx: index('idx_movies_trending').on(t.trending),
}));

export const watchHistory = table('watch_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  telegramId: integer('telegram_id').notNull(),
  movieId: integer('movie_id').notNull(),
  playbackPosition: integer('playback_position').default(0),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
}, (t) => ({
  userMovieIdx: uniqueIndex('uidx_history_user_movie').on(t.telegramId, t.movieId),
}));

export const watchlist = table('watchlist', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  telegramId: integer('telegram_id').notNull(),
  movieId: integer('movie_id').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
}, (t) => ({
  userMovieIdx: uniqueIndex('uidx_watchlist_user_movie').on(t.telegramId, t.movieId),
}));

export const adActivity = table('ad_activity', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  telegramId: integer('telegram_id').notNull(),
  movieId: integer('movie_id').notNull(),
  actionType: text('action_type').notNull(),
  completionStatus: text('completion_status').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`(unixepoch())`),
}, (t) => ({
  userMovieActionIdx: index('idx_ad_activity_user_movie_action').on(t.telegramId, t.movieId, t.actionType),
}));
