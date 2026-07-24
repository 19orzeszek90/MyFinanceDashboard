CREATE TABLE "budget_settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"monthly_net_income" numeric(12, 2) DEFAULT '0' NOT NULL,
	"secondary_income" numeric(12, 2) DEFAULT '0' NOT NULL,
	"irregular_income_buffer" numeric(12, 2) DEFAULT '0' NOT NULL,
	"currency" varchar(3) DEFAULT 'PLN' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
