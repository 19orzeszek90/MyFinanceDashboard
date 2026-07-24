CREATE TYPE "public"."loan_status" AS ENUM('active', 'archived', 'paid', 'defaulted');--> statement-breakpoint
CREATE TYPE "public"."payment_status" AS ENUM('pending', 'paid', 'missed', 'skipped');--> statement-breakpoint
CREATE TYPE "public"."recurring_expense_budget_bucket" AS ENUM('needs', 'wants', 'savings');--> statement-breakpoint
CREATE TYPE "public"."recurring_expense_status" AS ENUM('active', 'paused', 'archived');--> statement-breakpoint
CREATE TABLE "loans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"bank" varchar(255) NOT NULL,
	"account_number" varchar(50),
	"principal_amount" numeric(12, 2),
	"total_amount" numeric(12, 2) NOT NULL,
	"remaining_amount" numeric(12, 2) NOT NULL,
	"monthly_payment" numeric(12, 2) NOT NULL,
	"interest_rate" numeric(5, 2),
	"currency" varchar(3) DEFAULT 'PLN' NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date,
	"next_payment_date" date,
	"payment_day" integer NOT NULL,
	"total_payments" integer NOT NULL,
	"paid_payments" integer DEFAULT 0 NOT NULL,
	"status" "loan_status" DEFAULT 'active' NOT NULL,
	"description" text,
	"category" varchar(100),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"archived_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"loan_id" uuid NOT NULL,
	"installment_number" integer NOT NULL,
	"due_date" date NOT NULL,
	"paid_date" date,
	"amount" numeric(12, 2) NOT NULL,
	"paid_amount" numeric(12, 2),
	"status" "payment_status" DEFAULT 'pending' NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "recurring_expenses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"vendor" varchar(255),
	"account_number" varchar(50),
	"amount" numeric(12, 2) NOT NULL,
	"currency" varchar(3) DEFAULT 'PLN' NOT NULL,
	"due_day" integer NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date,
	"category" varchar(100),
	"budget_bucket" "recurring_expense_budget_bucket" DEFAULT 'needs' NOT NULL,
	"is_autopay" boolean DEFAULT false NOT NULL,
	"notes" text,
	"status" "recurring_expense_status" DEFAULT 'active' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_loan_id_loans_id_fk" FOREIGN KEY ("loan_id") REFERENCES "public"."loans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "loans_status_idx" ON "loans" USING btree ("status");--> statement-breakpoint
CREATE INDEX "loans_next_payment_idx" ON "loans" USING btree ("next_payment_date");--> statement-breakpoint
CREATE INDEX "payments_loan_id_idx" ON "payments" USING btree ("loan_id");--> statement-breakpoint
CREATE INDEX "payments_status_idx" ON "payments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "payments_due_date_idx" ON "payments" USING btree ("due_date");--> statement-breakpoint
CREATE INDEX "recurring_expenses_status_idx" ON "recurring_expenses" USING btree ("status");--> statement-breakpoint
CREATE INDEX "recurring_expenses_due_day_idx" ON "recurring_expenses" USING btree ("due_day");