-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "demo";

-- CreateEnum
CREATE TYPE "demo"."WegoLedgerEntryType" AS ENUM ('DEBIT', 'CREDIT');

-- CreateEnum
CREATE TYPE "demo"."WegoOrderStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'WAITING_FOR_EXECUTION', 'SENT', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "demo"."WegoPaymentMethod" AS ENUM ('CASH', 'BANK_TRANSFER', 'CHECK', 'CREDIT', 'WITH_GOODS', 'OTHER');

-- CreateEnum
CREATE TYPE "demo"."WegoInventoryMovementType" AS ENUM ('IN', 'OUT', 'ADJUST', 'TRANSFER');

-- CreateEnum
CREATE TYPE "demo"."WegoFinancialTransactionType" AS ENUM ('INCOME', 'EXPENSE', 'TRANSFER', 'ADJUSTMENT');

-- CreateEnum
CREATE TYPE "demo"."WegoTaskStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'DONE', 'CANCELLED');

-- CreateEnum
CREATE TYPE "demo"."WegoTaskPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');

-- CreateTable
CREATE TABLE "demo"."wego_roles" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_permissions" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "module" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_role_permissions" (
    "id" TEXT NOT NULL,
    "role_id" TEXT NOT NULL,
    "permission_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_role_permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_users" (
    "id" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "email" TEXT,
    "username" TEXT,
    "password_hash" TEXT NOT NULL,
    "role_id" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_login_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_audit_logs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "action_type" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,
    "entity_id" TEXT,
    "old_value" JSONB,
    "new_value" JSONB,
    "metadata" JSONB,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_customers" (
    "id" TEXT NOT NULL,
    "customer_code" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "name_he" TEXT,
    "name_ar" TEXT,
    "name_en" TEXT,
    "phone" TEXT,
    "phone2" TEXT,
    "email" TEXT,
    "city" TEXT,
    "country" TEXT,
    "address" TEXT,
    "customer_type" TEXT,
    "notes" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_customer_contacts" (
    "id" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "role_title" TEXT,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_customer_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_customer_ledger" (
    "id" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "entry_type" "demo"."WegoLedgerEntryType" NOT NULL,
    "amount_usd" DECIMAL(19,4),
    "amount_ils" DECIMAL(19,4),
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "reference_type" TEXT,
    "reference_id" TEXT,
    "description" TEXT,
    "entry_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_customer_ledger_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_orders" (
    "id" TEXT NOT NULL,
    "order_number" TEXT NOT NULL,
    "customer_id" TEXT,
    "status" "demo"."WegoOrderStatus" NOT NULL DEFAULT 'OPEN',
    "order_date" TIMESTAMP(3),
    "week_code" TEXT,
    "source_country" TEXT,
    "amount_usd" DECIMAL(19,4),
    "total_usd" DECIMAL(19,4),
    "amount_ils" DECIMAL(19,4),
    "total_ils" DECIMAL(19,4),
    "exchange_rate" DECIMAL(19,6),
    "notes" TEXT,
    "created_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_order_items" (
    "id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "product_id" TEXT,
    "description" TEXT NOT NULL,
    "quantity" DECIMAL(19,4) NOT NULL DEFAULT 1,
    "unit_price_usd" DECIMAL(19,4),
    "total_usd" DECIMAL(19,4),
    "weight_kg" DECIMAL(19,4),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_order_status_history" (
    "id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "from_status" "demo"."WegoOrderStatus",
    "to_status" "demo"."WegoOrderStatus" NOT NULL,
    "changed_by_id" TEXT,
    "reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_order_status_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_payments" (
    "id" TEXT NOT NULL,
    "payment_number" INTEGER,
    "payment_code" TEXT,
    "customer_id" TEXT,
    "payment_date" TIMESTAMP(3),
    "currency" TEXT NOT NULL DEFAULT 'ILS',
    "amount_usd" DECIMAL(19,4),
    "amount_ils" DECIMAL(19,4),
    "exchange_rate" DECIMAL(19,6),
    "payment_method" "demo"."WegoPaymentMethod",
    "notes" TEXT,
    "created_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_payment_allocations" (
    "id" TEXT NOT NULL,
    "payment_id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "amount_usd" DECIMAL(19,4),
    "amount_ils" DECIMAL(19,4),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_payment_allocations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_suppliers" (
    "id" TEXT NOT NULL,
    "supplier_code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contact_name" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "city" TEXT,
    "country" TEXT,
    "notes" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_suppliers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_supplier_payments" (
    "id" TEXT NOT NULL,
    "supplier_id" TEXT NOT NULL,
    "payment_date" TIMESTAMP(3) NOT NULL,
    "amount_usd" DECIMAL(19,4),
    "amount_ils" DECIMAL(19,4),
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "payment_method" "demo"."WegoPaymentMethod",
    "reference" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_supplier_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_product_categories" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "parent_id" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_product_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_products" (
    "id" TEXT NOT NULL,
    "sku" TEXT,
    "name" TEXT NOT NULL,
    "category_id" TEXT,
    "description" TEXT,
    "unit" TEXT NOT NULL DEFAULT 'unit',
    "default_price_usd" DECIMAL(19,4),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_inventory" (
    "id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "location" TEXT NOT NULL DEFAULT 'main',
    "quantity_on_hand" DECIMAL(19,4) NOT NULL DEFAULT 0,
    "reorder_level" DECIMAL(19,4),
    "last_counted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_inventory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_inventory_movements" (
    "id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "inventory_id" TEXT,
    "movement_type" "demo"."WegoInventoryMovementType" NOT NULL,
    "quantity" DECIMAL(19,4) NOT NULL,
    "reference_type" TEXT,
    "reference_id" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_inventory_movements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_expenses" (
    "id" TEXT NOT NULL,
    "expense_date" TIMESTAMP(3) NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "amount_usd" DECIMAL(19,4),
    "amount_ils" DECIMAL(19,4),
    "currency" TEXT NOT NULL DEFAULT 'ILS',
    "paid_by_id" TEXT,
    "supplier_id" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_expenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_financial_transactions" (
    "id" TEXT NOT NULL,
    "transaction_type" "demo"."WegoFinancialTransactionType" NOT NULL,
    "transaction_date" TIMESTAMP(3) NOT NULL,
    "amount_usd" DECIMAL(19,4),
    "amount_ils" DECIMAL(19,4),
    "currency" TEXT NOT NULL DEFAULT 'ILS',
    "reference_type" TEXT,
    "reference_id" TEXT,
    "description" TEXT,
    "created_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_financial_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_tasks" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "status" "demo"."WegoTaskStatus" NOT NULL DEFAULT 'OPEN',
    "priority" "demo"."WegoTaskPriority" NOT NULL DEFAULT 'MEDIUM',
    "assigned_to_id" TEXT,
    "due_date" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "created_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_notifications" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT,
    "payload" JSONB,
    "read_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demo"."wego_reports" (
    "id" TEXT NOT NULL,
    "report_key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "parameters" JSONB,
    "generated_at" TIMESTAMP(3),
    "generated_by_id" TEXT,
    "file_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wego_reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "wego_roles_key_key" ON "demo"."wego_roles"("key");

-- CreateIndex
CREATE UNIQUE INDEX "wego_permissions_key_key" ON "demo"."wego_permissions"("key");

-- CreateIndex
CREATE INDEX "wego_role_permissions_role_id_idx" ON "demo"."wego_role_permissions"("role_id");

-- CreateIndex
CREATE INDEX "wego_role_permissions_permission_id_idx" ON "demo"."wego_role_permissions"("permission_id");

-- CreateIndex
CREATE UNIQUE INDEX "wego_role_permissions_role_id_permission_id_key" ON "demo"."wego_role_permissions"("role_id", "permission_id");

-- CreateIndex
CREATE UNIQUE INDEX "wego_users_email_key" ON "demo"."wego_users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "wego_users_username_key" ON "demo"."wego_users"("username");

-- CreateIndex
CREATE INDEX "wego_users_role_id_idx" ON "demo"."wego_users"("role_id");

-- CreateIndex
CREATE INDEX "wego_audit_logs_user_id_idx" ON "demo"."wego_audit_logs"("user_id");

-- CreateIndex
CREATE INDEX "wego_audit_logs_action_type_idx" ON "demo"."wego_audit_logs"("action_type");

-- CreateIndex
CREATE INDEX "wego_audit_logs_entity_type_idx" ON "demo"."wego_audit_logs"("entity_type");

-- CreateIndex
CREATE INDEX "wego_audit_logs_entity_id_idx" ON "demo"."wego_audit_logs"("entity_id");

-- CreateIndex
CREATE INDEX "wego_audit_logs_created_at_idx" ON "demo"."wego_audit_logs"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "wego_customers_customer_code_key" ON "demo"."wego_customers"("customer_code");

-- CreateIndex
CREATE INDEX "wego_customers_customer_code_idx" ON "demo"."wego_customers"("customer_code");

-- CreateIndex
CREATE INDEX "wego_customers_display_name_idx" ON "demo"."wego_customers"("display_name");

-- CreateIndex
CREATE INDEX "wego_customers_phone_idx" ON "demo"."wego_customers"("phone");

-- CreateIndex
CREATE INDEX "wego_customers_is_active_created_at_idx" ON "demo"."wego_customers"("is_active", "created_at");

-- CreateIndex
CREATE INDEX "wego_customer_contacts_customer_id_idx" ON "demo"."wego_customer_contacts"("customer_id");

-- CreateIndex
CREATE INDEX "wego_customer_ledger_customer_id_idx" ON "demo"."wego_customer_ledger"("customer_id");

-- CreateIndex
CREATE INDEX "wego_customer_ledger_entry_date_idx" ON "demo"."wego_customer_ledger"("entry_date");

-- CreateIndex
CREATE INDEX "wego_customer_ledger_reference_type_reference_id_idx" ON "demo"."wego_customer_ledger"("reference_type", "reference_id");

-- CreateIndex
CREATE UNIQUE INDEX "wego_orders_order_number_key" ON "demo"."wego_orders"("order_number");

-- CreateIndex
CREATE INDEX "wego_orders_order_number_idx" ON "demo"."wego_orders"("order_number");

-- CreateIndex
CREATE INDEX "wego_orders_customer_id_idx" ON "demo"."wego_orders"("customer_id");

-- CreateIndex
CREATE INDEX "wego_orders_status_idx" ON "demo"."wego_orders"("status");

-- CreateIndex
CREATE INDEX "wego_orders_order_date_idx" ON "demo"."wego_orders"("order_date");

-- CreateIndex
CREATE INDEX "wego_orders_week_code_idx" ON "demo"."wego_orders"("week_code");

-- CreateIndex
CREATE INDEX "wego_order_items_order_id_idx" ON "demo"."wego_order_items"("order_id");

-- CreateIndex
CREATE INDEX "wego_order_items_product_id_idx" ON "demo"."wego_order_items"("product_id");

-- CreateIndex
CREATE INDEX "wego_order_status_history_order_id_idx" ON "demo"."wego_order_status_history"("order_id");

-- CreateIndex
CREATE INDEX "wego_order_status_history_created_at_idx" ON "demo"."wego_order_status_history"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "wego_payments_payment_code_key" ON "demo"."wego_payments"("payment_code");

-- CreateIndex
CREATE INDEX "wego_payments_payment_number_idx" ON "demo"."wego_payments"("payment_number");

-- CreateIndex
CREATE INDEX "wego_payments_customer_id_idx" ON "demo"."wego_payments"("customer_id");

-- CreateIndex
CREATE INDEX "wego_payments_payment_date_idx" ON "demo"."wego_payments"("payment_date");

-- CreateIndex
CREATE INDEX "wego_payment_allocations_payment_id_idx" ON "demo"."wego_payment_allocations"("payment_id");

-- CreateIndex
CREATE INDEX "wego_payment_allocations_order_id_idx" ON "demo"."wego_payment_allocations"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "wego_suppliers_supplier_code_key" ON "demo"."wego_suppliers"("supplier_code");

-- CreateIndex
CREATE INDEX "wego_suppliers_supplier_code_idx" ON "demo"."wego_suppliers"("supplier_code");

-- CreateIndex
CREATE INDEX "wego_suppliers_name_idx" ON "demo"."wego_suppliers"("name");

-- CreateIndex
CREATE INDEX "wego_supplier_payments_supplier_id_idx" ON "demo"."wego_supplier_payments"("supplier_id");

-- CreateIndex
CREATE INDEX "wego_supplier_payments_payment_date_idx" ON "demo"."wego_supplier_payments"("payment_date");

-- CreateIndex
CREATE INDEX "wego_product_categories_parent_id_idx" ON "demo"."wego_product_categories"("parent_id");

-- CreateIndex
CREATE INDEX "wego_product_categories_name_idx" ON "demo"."wego_product_categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "wego_products_sku_key" ON "demo"."wego_products"("sku");

-- CreateIndex
CREATE INDEX "wego_products_category_id_idx" ON "demo"."wego_products"("category_id");

-- CreateIndex
CREATE INDEX "wego_products_name_idx" ON "demo"."wego_products"("name");

-- CreateIndex
CREATE INDEX "wego_inventory_product_id_idx" ON "demo"."wego_inventory"("product_id");

-- CreateIndex
CREATE UNIQUE INDEX "wego_inventory_product_id_location_key" ON "demo"."wego_inventory"("product_id", "location");

-- CreateIndex
CREATE INDEX "wego_inventory_movements_product_id_idx" ON "demo"."wego_inventory_movements"("product_id");

-- CreateIndex
CREATE INDEX "wego_inventory_movements_inventory_id_idx" ON "demo"."wego_inventory_movements"("inventory_id");

-- CreateIndex
CREATE INDEX "wego_inventory_movements_movement_type_idx" ON "demo"."wego_inventory_movements"("movement_type");

-- CreateIndex
CREATE INDEX "wego_expenses_expense_date_idx" ON "demo"."wego_expenses"("expense_date");

-- CreateIndex
CREATE INDEX "wego_expenses_category_idx" ON "demo"."wego_expenses"("category");

-- CreateIndex
CREATE INDEX "wego_expenses_supplier_id_idx" ON "demo"."wego_expenses"("supplier_id");

-- CreateIndex
CREATE INDEX "wego_financial_transactions_transaction_date_idx" ON "demo"."wego_financial_transactions"("transaction_date");

-- CreateIndex
CREATE INDEX "wego_financial_transactions_transaction_type_idx" ON "demo"."wego_financial_transactions"("transaction_type");

-- CreateIndex
CREATE INDEX "wego_financial_transactions_reference_type_reference_id_idx" ON "demo"."wego_financial_transactions"("reference_type", "reference_id");

-- CreateIndex
CREATE INDEX "wego_tasks_status_idx" ON "demo"."wego_tasks"("status");

-- CreateIndex
CREATE INDEX "wego_tasks_assigned_to_id_idx" ON "demo"."wego_tasks"("assigned_to_id");

-- CreateIndex
CREATE INDEX "wego_tasks_due_date_idx" ON "demo"."wego_tasks"("due_date");

-- CreateIndex
CREATE INDEX "wego_notifications_user_id_created_at_idx" ON "demo"."wego_notifications"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "wego_notifications_user_id_read_at_idx" ON "demo"."wego_notifications"("user_id", "read_at");

-- CreateIndex
CREATE INDEX "wego_reports_report_key_idx" ON "demo"."wego_reports"("report_key");

-- CreateIndex
CREATE INDEX "wego_reports_generated_at_idx" ON "demo"."wego_reports"("generated_at");

-- AddForeignKey
ALTER TABLE "demo"."wego_role_permissions" ADD CONSTRAINT "wego_role_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "demo"."wego_roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_role_permissions" ADD CONSTRAINT "wego_role_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "demo"."wego_permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_users" ADD CONSTRAINT "wego_users_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "demo"."wego_roles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_audit_logs" ADD CONSTRAINT "wego_audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "demo"."wego_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_customer_contacts" ADD CONSTRAINT "wego_customer_contacts_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "demo"."wego_customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_customer_ledger" ADD CONSTRAINT "wego_customer_ledger_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "demo"."wego_customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_orders" ADD CONSTRAINT "wego_orders_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "demo"."wego_customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_orders" ADD CONSTRAINT "wego_orders_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "demo"."wego_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_order_items" ADD CONSTRAINT "wego_order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "demo"."wego_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_order_items" ADD CONSTRAINT "wego_order_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "demo"."wego_products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_order_status_history" ADD CONSTRAINT "wego_order_status_history_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "demo"."wego_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_order_status_history" ADD CONSTRAINT "wego_order_status_history_changed_by_id_fkey" FOREIGN KEY ("changed_by_id") REFERENCES "demo"."wego_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_payments" ADD CONSTRAINT "wego_payments_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "demo"."wego_customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_payments" ADD CONSTRAINT "wego_payments_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "demo"."wego_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_payment_allocations" ADD CONSTRAINT "wego_payment_allocations_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "demo"."wego_payments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_payment_allocations" ADD CONSTRAINT "wego_payment_allocations_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "demo"."wego_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_supplier_payments" ADD CONSTRAINT "wego_supplier_payments_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "demo"."wego_suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_product_categories" ADD CONSTRAINT "wego_product_categories_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "demo"."wego_product_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_products" ADD CONSTRAINT "wego_products_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "demo"."wego_product_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_inventory" ADD CONSTRAINT "wego_inventory_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "demo"."wego_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_inventory_movements" ADD CONSTRAINT "wego_inventory_movements_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "demo"."wego_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_inventory_movements" ADD CONSTRAINT "wego_inventory_movements_inventory_id_fkey" FOREIGN KEY ("inventory_id") REFERENCES "demo"."wego_inventory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_expenses" ADD CONSTRAINT "wego_expenses_paid_by_id_fkey" FOREIGN KEY ("paid_by_id") REFERENCES "demo"."wego_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_expenses" ADD CONSTRAINT "wego_expenses_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "demo"."wego_suppliers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_financial_transactions" ADD CONSTRAINT "wego_financial_transactions_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "demo"."wego_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_tasks" ADD CONSTRAINT "wego_tasks_assigned_to_id_fkey" FOREIGN KEY ("assigned_to_id") REFERENCES "demo"."wego_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_tasks" ADD CONSTRAINT "wego_tasks_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "demo"."wego_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_notifications" ADD CONSTRAINT "wego_notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "demo"."wego_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demo"."wego_reports" ADD CONSTRAINT "wego_reports_generated_by_id_fkey" FOREIGN KEY ("generated_by_id") REFERENCES "demo"."wego_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
