import { defineConfig } from '@prisma/config';
import { loadEnvConfig } from '@next/env';

// Next.js හි පරිසර විචල්‍යයන් (.env සහ .env.local) බලහත්කාරයෙන් පූරණය කිරීම
const projectDir = process.cwd();
loadEnvConfig(projectDir);

export default defineConfig({
  datasource: {
    // දැන් Prisma හට ඔබගේ URL එක කිසිදු ගැටලුවකින් තොරව හඳුනාගත හැක
    url: (process.env.DIRECT_URL || process.env.DATABASE_URL) as string, 
  },
});