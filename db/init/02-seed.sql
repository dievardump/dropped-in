-- Invented data: no real post, page or person. 45 tracks, 50 posts.
-- 45 tracks = 3 pages of 20, the last one with fewer than 10 rows (a case the old site lost).
SET NAMES utf8mb4;

INSERT INTO fb_pages (id, facebook_id, slug, name) VALUES
  (1, '100000000000001', 'red-room', 'Red Room Music'),
  (2, '100000000000002', 'blue-room', 'Blue Room Music');

INSERT INTO fb_users (id, facebook_id) VALUES (1, 'invented-user-1'), (2, 'invented-user-2');

-- Track 3 is on DailyMotion (no player), track 4 on SoundCloud, all others on YouTube.
-- The two YouTube videos are the ones used in Google's own player documentation and Big Buck Bunny.
INSERT INTO tracks (id, created_at, updated_at, link, title, provider, provider_object_id, thumbnail_url, count)
SELECT
  seq, '2020-01-01 10:00:00', '2020-01-01 10:00:00',
  CONCAT('https://example.com/track/', seq),
  CONCAT('Artist ', LPAD(seq, 2, '0'), ' - Invented Song ', seq, IF(seq % 9 = 0, ' (Midnight Remix)', '')),
  CASE seq WHEN 3 THEN 'DailyMotion' WHEN 4 THEN 'SoundCloud' ELSE 'YouTube' END,
  CASE
    WHEN seq = 3 THEN NULL
    WHEN seq = 4 THEN 'https://soundcloud.com/forss/flickermood'
    WHEN seq % 2 = 0 THEN 'aqz-KE-bpKQ'
    ELSE 'M7lc1UVf-VE'
  END,
  '/android-chrome-192x192.png',
  1
FROM seq_1_to_45;

-- One post per track, newest first: track 1 on 2017-06-30, track 45 on 2017-05-17.
INSERT INTO fb_posts (id, created_at, updated_at, facebook_id, name, message, fb_user_id, fb_page_id, track_id)
SELECT
  seq, TIMESTAMP('2017-06-30 12:00:00') - INTERVAL (seq - 1) DAY, '2020-01-01 10:00:00',
  CONCAT('10000000000000', 1 + seq % 2, '_', seq), t.title, CONCAT('heard in the morning, number ', seq),
  1 + seq % 2, 1 + seq % 2, seq
FROM seq_1_to_45 JOIN tracks t ON t.id = seq;

-- Track 40 was posted again, later than everything else, but stored after its old post:
-- sorting by date must use the latest post, not the first stored one.
INSERT INTO fb_posts (id, created_at, updated_at, facebook_id, name, message, fb_user_id, fb_page_id, track_id)
SELECT 46, '2017-07-01 08:30:05', '2020-01-01 10:00:00', '100000000000001_46', title, 'closing set\nsecond line', 1, 1, id
FROM tracks WHERE id = 40;

-- Track 10 is the most posted one.
INSERT INTO fb_posts (id, created_at, updated_at, facebook_id, name, message, fb_user_id, fb_page_id, track_id)
SELECT 46 + seq, TIMESTAMP('2016-01-01 00:00:00') + INTERVAL seq DAY, '2020-01-01 10:00:00',
  CONCAT('100000000000002_', 46 + seq), title, '', 2, 2, id
FROM tracks JOIN seq_1_to_4 WHERE id = 10;

UPDATE fb_posts p JOIN tracks t ON t.id = p.track_id SET p.`fulltext` = CONCAT_WS(' ', p.name, p.message, t.link, t.title);
UPDATE tracks t SET count = (SELECT COUNT(*) FROM fb_posts p WHERE p.track_id = t.id);

-- On Facebook, the id of some posts starts with the person who posted instead of the page.
UPDATE fb_posts SET facebook_id = '900000000000009_7' WHERE id = 7;
