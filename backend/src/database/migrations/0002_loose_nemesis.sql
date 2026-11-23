CREATE TABLE IF NOT EXISTS "room_video_queue" (
	"id" uuid PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"room_id" uuid NOT NULL,
	"video_url" text NOT NULL,
	"video_source" varchar(50) NOT NULL,
	"video_id" varchar(255) NOT NULL,
	"added_by" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "room_video_queue_room_video_unique" ON "room_video_queue" ("room_id","video_id");--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "room_video_queue" ADD CONSTRAINT "room_video_queue_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "rooms"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "room_video_queue" ADD CONSTRAINT "room_video_queue_added_by_users_id_fk" FOREIGN KEY ("added_by") REFERENCES "users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
