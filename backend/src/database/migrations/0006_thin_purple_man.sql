CREATE TABLE IF NOT EXISTS "organization_administrators" (
	"id" uuid PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"organization_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP INDEX IF EXISTS "organization_company_membership_unique";--> statement-breakpoint
ALTER TABLE "organization_memberships" ALTER COLUMN "branch_id" SET NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "organization_administrator_unique" ON "organization_administrators" ("organization_id","user_id");--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "organization_administrators" ADD CONSTRAINT "organization_administrators_organization_id_organizations_id_fk" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "organization_administrators" ADD CONSTRAINT "organization_administrators_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
