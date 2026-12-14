-- Remember the last two-factor code step used, so a code cannot be used twice.
ALTER TABLE "User" ADD COLUMN     "totpLastStep" INTEGER;
