-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Permissions" ADD VALUE 'ALL';
ALTER TYPE "Permissions" ADD VALUE 'UPDATE_STAFF';
ALTER TYPE "Permissions" ADD VALUE 'CREATE_CUSTOMER';
ALTER TYPE "Permissions" ADD VALUE 'READ_CUSTOMER';
ALTER TYPE "Permissions" ADD VALUE 'DELETE_CUSTOMER';
ALTER TYPE "Permissions" ADD VALUE 'UPDATE_CUSTOMER';
