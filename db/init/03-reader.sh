#!/bin/bash
# The app's own account: read-only, and blind to who posted (fb_users, fb_posts.fb_user_id).
set -euo pipefail
: "${APP_DB_USER:?}" "${APP_DB_PASSWORD:?}"
mariadb -uroot -p"$MARIADB_ROOT_PASSWORD" <<SQL
CREATE USER '$APP_DB_USER'@'%' IDENTIFIED BY '$APP_DB_PASSWORD';
GRANT SELECT ON \`$MARIADB_DATABASE\`.tracks TO '$APP_DB_USER'@'%';
GRANT SELECT ON \`$MARIADB_DATABASE\`.fb_pages TO '$APP_DB_USER'@'%';
GRANT SELECT (id, created_at, updated_at, facebook_id, name, message, \`fulltext\`, fb_page_id, track_id)
  ON \`$MARIADB_DATABASE\`.fb_posts TO '$APP_DB_USER'@'%';
SQL
