import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const BASE = "https://haowallpaper.com/link//common/file/getCroppingImg";

interface ScrapedWallpaper {
  sourceId: string;
  title: string;
  imageUrl: string;
}

async function scrapePage(page: number): Promise<ScrapedWallpaper[]> {
  const url = `https://haowallpaper.com/homeView?page=${page}`;
  const res = await fetch(url);
  if (!res.ok) {
    console.error(`Page ${page}: HTTP ${res.status}`);
    return [];
  }
  const html = await res.text();

  // Extract wallpaper cards: img src with getCroppingImg and their alt titles
  const regex = /getCroppingImg\/(\d+)"[^>]*alt="([^"]*)"/g;
  const wallpapers: ScrapedWallpaper[] = [];
  let match;

  while ((match = regex.exec(html)) !== null) {
    const sourceId = match[1];
    // Skip background image IDs (not card wallpapers)
    const title = match[2]
      .replace(/「哲风壁纸」/g, "")
      .replace(/[「」]/g, "")
      .trim();
    wallpapers.push({
      sourceId,
      title,
      imageUrl: `${BASE}/${sourceId}`,
    });
  }

  return wallpapers;
}

async function main() {
  console.log("开始抓取壁纸数据...");

  const allWallpapers: ScrapedWallpaper[] = [];

  for (let page = 1; page <= 20; page++) {
    console.log(`抓取第 ${page}/20 页...`);
    const wallpapers = await scrapePage(page);
    console.log(`  找到 ${wallpapers.length} 张壁纸`);
    allWallpapers.push(...wallpapers);

    // Rate limit: be polite
    if (page < 20) {
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

  console.log(`\n共抓取 ${allWallpapers.length} 张壁纸，开始写入数据库...`);

  let created = 0;
  let skipped = 0;

  for (const wp of allWallpapers) {
    try {
      await prisma.wallpaper.upsert({
        where: { sourceId: wp.sourceId },
        update: { title: wp.title },
        create: {
          sourceId: wp.sourceId,
          title: wp.title,
          imageUrl: wp.imageUrl,
        },
      });
      created++;
    } catch (e) {
      skipped++;
      console.error(`跳过 ${wp.sourceId}: ${e}`);
    }
  }

  console.log(`\n完成！新增 ${created} 张，跳过 ${skipped} 张`);
  console.log(`数据库共有 ${await prisma.wallpaper.count()} 张壁纸`);

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
