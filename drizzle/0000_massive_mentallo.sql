CREATE TABLE `accounts` (
	`id` text PRIMARY KEY NOT NULL,
	`company_name` text NOT NULL,
	`slug` text NOT NULL,
	`industry` text NOT NULL,
	`west_java_zone` text NOT NULL,
	`industrial_estate` text NOT NULL,
	`tier` text NOT NULL,
	`is_fast_track_cashflow` integer DEFAULT false NOT NULL,
	`eproc_portal` text DEFAULT 'NONE' NOT NULL,
	`eproc_status` text DEFAULT 'NOT_REGISTERED_YET' NOT NULL,
	`estimated_monthly_volume` integer DEFAULT 100 NOT NULL,
	`primary_route` text DEFAULT 'EU_ROTTERDAM' NOT NULL,
	`internal_notes` text DEFAULT '' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `accounts_slug_unique` ON `accounts` (`slug`);--> statement-breakpoint
CREATE TABLE `admin_users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`display_name` text NOT NULL,
	`password_hash` text NOT NULL,
	`password_salt` text NOT NULL,
	`role` text DEFAULT 'CEO' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_users_email_unique` ON `admin_users` (`email`);--> statement-breakpoint
CREATE TABLE `buying_committee_contacts` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`seat_role` text NOT NULL,
	`contact_name` text DEFAULT '' NOT NULL,
	`job_title` text DEFAULT '' NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`whatsapp` text DEFAULT '' NOT NULL,
	`is_primary_contact` integer DEFAULT false NOT NULL,
	`engagement_status` text DEFAULT 'UNIDENTIFIED' NOT NULL,
	`last_touch_at` text,
	`notes` text DEFAULT '' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `company_settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`legal_name` text NOT NULL,
	`brand_name` text NOT NULL,
	`owner_name` text NOT NULL,
	`tax_mode_default` text DEFAULT 'NON_PKP' NOT NULL,
	`factory_address` text DEFAULT '' NOT NULL,
	`show_exact_address` integer DEFAULT false NOT NULL,
	`public_location_label` text NOT NULL,
	`whatsapp_number` text NOT NULL,
	`corporate_email` text NOT NULL,
	`site_domain` text NOT NULL,
	`working_capital_limit_idr` integer DEFAULT 5000000 NOT NULL,
	`default_payment_term` text DEFAULT 'DP50_COD50' NOT NULL,
	`grade_b_hpp_surcharge_idr` integer DEFAULT 30000 NOT NULL,
	`grade_b_sell_surcharge_idr` integer DEFAULT 45000 NOT NULL,
	`pe_coating_hpp_surcharge_idr` integer DEFAULT 15000 NOT NULL,
	`pe_coating_sell_surcharge_idr` integer DEFAULT 20000 NOT NULL,
	`custom_cad_hpp_per_m2_idr` integer DEFAULT 48000 NOT NULL,
	`custom_cad_sell_per_m2_idr` integer DEFAULT 84000 NOT NULL,
	`trial_offer_config_json` text NOT NULL,
	`documents_json` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `digital_sales_rooms` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`proposal_id` text,
	`slug` text NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`pin_required` integer DEFAULT true NOT NULL,
	`pin_hash` text,
	`pin_code_admin` text,
	`custom_roi_json` text,
	`welcome_message_id` text DEFAULT '' NOT NULL,
	`welcome_message_en` text DEFAULT '' NOT NULL,
	`view_count` integer DEFAULT 0 NOT NULL,
	`last_viewed_at` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`proposal_id`) REFERENCES `proposals`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `digital_sales_rooms_slug_unique` ON `digital_sales_rooms` (`slug`);--> statement-breakpoint
CREATE TABLE `pallet_skus` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`name_id` text NOT NULL,
	`name_en` text NOT NULL,
	`category` text NOT NULL,
	`length_mm` integer NOT NULL,
	`width_mm` integer NOT NULL,
	`height_mm` integer NOT NULL,
	`unit_weight_kg` real NOT NULL,
	`static_load_kg` integer NOT NULL,
	`dynamic_load_kg` integer NOT NULL,
	`forklift_entry` text NOT NULL,
	`lead_time_workdays` text NOT NULL,
	`moq` integer NOT NULL,
	`hpp_grade_a_idr` integer NOT NULL,
	`price_moq_idr` integer NOT NULL,
	`price_tier_100_idr` integer NOT NULL,
	`price_tier_300_idr` integer NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `pallet_skus_code_unique` ON `pallet_skus` (`code`);--> statement-breakpoint
CREATE TABLE `proposals` (
	`id` text PRIMARY KEY NOT NULL,
	`proposal_number` text NOT NULL,
	`account_id` text,
	`prospect_company` text NOT NULL,
	`prospect_contact` text NOT NULL,
	`prospect_email` text DEFAULT '' NOT NULL,
	`industry` text NOT NULL,
	`material_grade` text DEFAULT 'GRADE_A_ECO' NOT NULL,
	`coating_option` text DEFAULT 'STANDARD_KRAFT' NOT NULL,
	`line_items_json` text NOT NULL,
	`internal_costing_json` text NOT NULL,
	`tax_mode` text DEFAULT 'NON_PKP' NOT NULL,
	`subtotal_idr` integer NOT NULL,
	`dpp_nilai_lain_idr` integer DEFAULT 0 NOT NULL,
	`ppn_idr` integer DEFAULT 0 NOT NULL,
	`grand_total_idr` integer NOT NULL,
	`payment_term` text DEFAULT 'DP50_COD50' NOT NULL,
	`cashflow_exposure_idr` integer DEFAULT 0 NOT NULL,
	`cashflow_warning_triggered` integer DEFAULT false NOT NULL,
	`roi_snapshot_json` text,
	`status` text DEFAULT 'DRAFT' NOT NULL,
	`valid_until` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `proposals_proposal_number_unique` ON `proposals` (`proposal_number`);--> statement-breakpoint
CREATE TABLE `roi_leads` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text,
	`company_name` text NOT NULL,
	`contact_name` text NOT NULL,
	`contact_role` text NOT NULL,
	`email` text NOT NULL,
	`whatsapp` text DEFAULT '' NOT NULL,
	`industry` text DEFAULT 'Manufacturing' NOT NULL,
	`transport_mode` text NOT NULL,
	`route_code` text NOT NULL,
	`monthly_volume` integer NOT NULL,
	`annual_savings_idr` integer NOT NULL,
	`annual_co2_saved_kg` real NOT NULL,
	`roi_snapshot_json` text NOT NULL,
	`uupdp_consent` integer DEFAULT true NOT NULL,
	`consent_timestamp` text NOT NULL,
	`consent_text_version` text DEFAULT 'UUPDP-2026-v1' NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE TABLE `trials` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text,
	`company_name` text NOT NULL,
	`contact_name` text NOT NULL,
	`contact_role` text NOT NULL,
	`email` text NOT NULL,
	`whatsapp` text NOT NULL,
	`west_java_zone` text DEFAULT 'ZONE_1_BANDUNG_RAYA' NOT NULL,
	`trial_type` text DEFAULT 'FREE_1_UNIT' NOT NULL,
	`stage` text DEFAULT 'REQUESTED' NOT NULL,
	`sku_code` text NOT NULL,
	`custom_dimensions` text DEFAULT '' NOT NULL,
	`cargo_weight_kg` real DEFAULT 500 NOT NULL,
	`forklift_type` text DEFAULT '4-way Forklift / Hand Pallet' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`uupdp_consent` integer DEFAULT true NOT NULL,
	`consent_timestamp` text NOT NULL,
	`consent_text_version` text DEFAULT 'UUPDP-2026-v1' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE set null
);
