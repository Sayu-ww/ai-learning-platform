DO $$ BEGIN
 ALTER TABLE "files" ADD CONSTRAINT "files_course_topic_id_course_topics_id_fk" FOREIGN KEY ("course_topic_id") REFERENCES "course_topics"("id") ON DELETE restrict ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
