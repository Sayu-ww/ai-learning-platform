CREATE TABLE IF NOT EXISTS "course_topics" (
	"id" uuid PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"course_id" uuid NOT NULL,
	"title" varchar(255) NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"archived_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "topic_id" uuid;--> statement-breakpoint
INSERT INTO "course_topics" ("course_id", "title", "order")
SELECT "id", 'General', 0 FROM "courses";--> statement-breakpoint
UPDATE "lessons" AS lesson
SET "topic_id" = topic."id"
FROM "course_topics" AS topic
WHERE topic."course_id" = lesson."course_id" AND topic."title" = 'General';--> statement-breakpoint
ALTER TABLE "lessons" ALTER COLUMN "topic_id" SET NOT NULL;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "lessons" ADD CONSTRAINT "lessons_topic_id_course_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "course_topics"("id") ON DELETE restrict ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "course_topics" ADD CONSTRAINT "course_topics_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
