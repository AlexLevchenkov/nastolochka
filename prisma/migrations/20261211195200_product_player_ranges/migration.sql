ALTER TABLE "Product"
ADD COLUMN "minPlayers" INTEGER,
ADD COLUMN "maxPlayers" INTEGER;

UPDATE "Product"
SET
  "minPlayers" = split_part(translate("players", '–—', '--'), '-', 1)::INTEGER,
  "maxPlayers" = COALESCE(
    NULLIF(split_part(translate("players", '–—', '--'), '-', 2), '')::INTEGER,
    split_part(translate("players", '–—', '--'), '-', 1)::INTEGER
  );

ALTER TABLE "Product"
ALTER COLUMN "minPlayers" SET NOT NULL,
ALTER COLUMN "maxPlayers" SET NOT NULL,
ADD CONSTRAINT "Product_player_count_range_check"
  CHECK ("minPlayers" > 0 AND "maxPlayers" >= "minPlayers");

ALTER TABLE "Product"
DROP COLUMN "players";
