ALTER TYPE "project_item_type" ADD VALUE IF NOT EXISTS 'video';
--> statement-breakpoint
ALTER TABLE "project_items" ADD COLUMN IF NOT EXISTS "room_id" uuid;
--> statement-breakpoint
ALTER TABLE "project_items" ADD COLUMN IF NOT EXISTS "video_url" text;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "project_items_room_id_idx" ON "project_items" ("room_id");
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "project_items" ADD CONSTRAINT "project_items_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "rooms"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
