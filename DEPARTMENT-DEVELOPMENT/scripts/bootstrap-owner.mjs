import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
  if (process.env.BOOTSTRAP_CONFIRM !== "CREATE_OWNER") {
    throw new Error("Explicit confirmation is required.");
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("OWNER_EMAIL must be a valid account email.");
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error("No registered account found for OWNER_EMAIL.");

  await prisma.$transaction(async (tx) => {
    const role = await tx.role.upsert({
      where: { code: "THE_CREATOR" },
      update: { name: "THE CREATOR", system: true },
      create: { code: "THE_CREATOR", name: "THE CREATOR", system: true },
    });

    const existing = await tx.userRole.findMany({
      where: { roleId: role.id },
      select: { userId: true },
    });
    if (existing.some((assignment) => assignment.userId !== user.id)) {
      throw new Error("THE_CREATOR is already assigned to another account. Refusing to replace the owner.");
    }

    await tx.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: role.id } },
      update: {},
      create: { userId: user.id, roleId: role.id },
    });

    await tx.auditLog.create({
      data: {
        actorId: user.id,
        action: "owner.bootstrap.completed",
        targetType: "User",
        targetId: user.id,
        metadata: { role: "THE_CREATOR", method: "protected-github-workflow" },
      },
    });
  });

  process.stdout.write("THE_CREATOR assigned successfully.\n");
}

main()
  .catch((error) => {
    process.stderr.write((error instanceof Error ? error.message : "Owner bootstrap failed") + "\n");
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
