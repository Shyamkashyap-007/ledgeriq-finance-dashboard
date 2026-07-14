import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create initial budget
  await prisma.budget.create({
    data: {
      monthlyLimit: 10000,
      spent: 2500,
      remaining: 7500,
    },
  });

  // Create demo transactions
  const now = new Date();
  
  await prisma.transaction.createMany({
    data: [
      {
        title: 'Salary',
        amount: 8000,
        type: 'INCOME',
        category: 'Salary',
        date: new Date(now.getFullYear(), now.getMonth(), 1),
      },
      {
        title: 'Groceries',
        amount: 400,
        type: 'EXPENSE',
        category: 'Food',
        date: new Date(now.getFullYear(), now.getMonth(), 5),
      },
      {
        title: 'Rent',
        amount: 2000,
        type: 'EXPENSE',
        category: 'Housing',
        date: new Date(now.getFullYear(), now.getMonth(), 1),
      },
      {
        title: 'Coffee',
        amount: 100,
        type: 'EXPENSE',
        category: 'Food',
        date: new Date(now.getFullYear(), now.getMonth(), 10), // A weekday or weekend depending on month
      }
    ]
  });

  console.log('Seed data inserted');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
