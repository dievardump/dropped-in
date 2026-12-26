-- Same schema as production, without the unused tables (users, tokens, adonis_schema).
SET NAMES utf8mb4;

CREATE TABLE fb_pages (
  id int(10) unsigned NOT NULL AUTO_INCREMENT,
  created_at timestamp NOT NULL DEFAULT current_timestamp(),
  updated_at timestamp NOT NULL DEFAULT current_timestamp(),
  facebook_id varchar(255) DEFAULT NULL,
  slug varchar(255) DEFAULT NULL,
  name varchar(255) DEFAULT NULL,
  active tinyint(1) DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY fb_pages_facebook_id_unique (facebook_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE fb_users (
  id int(10) unsigned NOT NULL AUTO_INCREMENT,
  created_at timestamp NOT NULL DEFAULT current_timestamp(),
  updated_at timestamp NOT NULL DEFAULT current_timestamp(),
  facebook_id varchar(255) NOT NULL,
  name varchar(255) DEFAULT 'Anon',
  PRIMARY KEY (id),
  UNIQUE KEY fb_users_facebook_id_unique (facebook_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tracks (
  id int(10) unsigned NOT NULL AUTO_INCREMENT,
  created_at datetime DEFAULT NULL,
  updated_at datetime DEFAULT NULL,
  link varchar(255) DEFAULT NULL,
  title varchar(255) DEFAULT NULL,
  provider enum('YouTube','SoundCloud','DailyMotion') DEFAULT NULL,
  provider_object_id varchar(255) DEFAULT NULL,
  thumbnail_url varchar(255) DEFAULT NULL,
  count int(10) unsigned DEFAULT NULL,
  last_posted timestamp NULL DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY tracks_link_unique (link)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE fb_posts (
  id int(10) unsigned NOT NULL AUTO_INCREMENT,
  created_at timestamp NULL DEFAULT NULL,
  updated_at timestamp NULL DEFAULT NULL,
  facebook_id varchar(255) DEFAULT NULL,
  name varchar(255) DEFAULT NULL,
  message longtext DEFAULT NULL,
  `fulltext` longtext DEFAULT NULL,
  fb_user_id int(10) unsigned DEFAULT NULL,
  fb_page_id int(10) unsigned DEFAULT NULL,
  track_id int(10) unsigned DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY fb_posts_facebook_id_unique (facebook_id),
  KEY fb_posts_fb_user_id_foreign (fb_user_id),
  KEY fb_posts_fb_page_id_foreign (fb_page_id),
  KEY fb_posts_track_id_foreign (track_id),
  FULLTEXT KEY `fulltext` (`fulltext`),
  CONSTRAINT fb_posts_fb_page_id_foreign FOREIGN KEY (fb_page_id) REFERENCES fb_pages (id),
  CONSTRAINT fb_posts_fb_user_id_foreign FOREIGN KEY (fb_user_id) REFERENCES fb_users (id),
  CONSTRAINT fb_posts_track_id_foreign FOREIGN KEY (track_id) REFERENCES tracks (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
