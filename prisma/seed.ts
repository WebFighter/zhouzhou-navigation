import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("admin123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@zhouzhou.com" },
    update: {},
    create: {
      email: "admin@zhouzhou.com",
      name: "管理员",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  const categories = await Promise.all([
    prisma.category.create({ data: { name: "热门推荐", icon: "Flame", sort: 0, userId: admin.id } }),
    prisma.category.create({ data: { name: "聊天机器人", icon: "MessageSquare", sort: 1, userId: admin.id } }),
    prisma.category.create({ data: { name: "文案写作", icon: "PenTool", sort: 2, userId: admin.id } }),
    prisma.category.create({ data: { name: "图像绘画", icon: "Image", sort: 3, userId: admin.id } }),
    prisma.category.create({ data: { name: "视频相关", icon: "Video", sort: 4, userId: admin.id } }),
    prisma.category.create({ data: { name: "音频音乐", icon: "Music", sort: 5, userId: admin.id } }),
    prisma.category.create({ data: { name: "代码编程", icon: "Code", sort: 6, userId: admin.id } }),
    prisma.category.create({ data: { name: "搜索引擎", icon: "Search", sort: 7, userId: admin.id } }),
    prisma.category.create({ data: { name: "AI智能体", icon: "Bot", sort: 8, userId: admin.id } }),
    prisma.category.create({ data: { name: "效率工具", icon: "Zap", sort: 9, userId: admin.id } }),
    prisma.category.create({ data: { name: "学习资源", icon: "BookOpen", sort: 10, userId: admin.id } }),
    prisma.category.create({ data: { name: "设计资源", icon: "Palette", sort: 11, userId: admin.id } }),
  ]);

  const tags = await Promise.all([
    prisma.tag.create({ data: { name: "免费" } }),
    prisma.tag.create({ data: { name: "付费" } }),
    prisma.tag.create({ data: { name: "开源" } }),
    prisma.tag.create({ data: { name: "热门" } }),
    prisma.tag.create({ data: { name: "国产" } }),
    prisma.tag.create({ data: { name: "英文" } }),
  ]);

  const [free, paid, open, hot, cn, en] = [0, 1, 2, 3, 4, 5];

  const links: { title: string; url: string; description: string; categoryIndex: number; tagIndices: number[]; icon?: string }[] = [
    // 热门推荐
    { title: "ChatGPT", url: "https://chat.openai.com", description: "OpenAI 出品的 AI 对话助手，支持多轮对话、代码生成、文件分析", categoryIndex: 0, tagIndices: [hot, paid, en], icon: "chatgpt" },
    { title: "Claude", url: "https://claude.ai", description: "Anthropic 出品的 AI 助手，擅长长文本分析和代码编写", categoryIndex: 0, tagIndices: [free, hot, en], icon: "claude" },
    { title: "Midjourney", url: "https://www.midjourney.com", description: "顶级 AI 绘画工具，生成高质量艺术风格图片", categoryIndex: 0, tagIndices: [paid, hot, en], icon: "midjourney" },
    { title: "GitHub Copilot", url: "https://github.com/features/copilot", description: "AI 编程助手，集成在 VS Code 中，智能代码补全", categoryIndex: 0, tagIndices: [paid, hot, en], icon: "github" },
    { title: "Perplexity", url: "https://www.perplexity.ai", description: "AI 搜索引擎，实时联网搜索并给出精准回答", categoryIndex: 0, tagIndices: [free, hot, en], icon: "perplexity" },
    { title: "Notion AI", url: "https://www.notion.so", description: "集成 AI 的全能工作空间，笔记、文档、项目管理", categoryIndex: 0, tagIndices: [paid, hot, en], icon: "notion" },

    // 聊天机器人
    { title: "文心一言", url: "https://yiyan.baidu.com", description: "百度出品的大语言模型对话助手", categoryIndex: 1, tagIndices: [free, cn], icon: "wenxin" },
    { title: "通义千问", url: "https://tongyi.aliyun.com", description: "阿里巴巴推出的大模型对话产品", categoryIndex: 1, tagIndices: [free, cn], icon: "tongyi" },
    { title: "豆包", url: "https://www.doubao.com", description: "字节跳动推出的 AI 助手，支持对话、写作、翻译", categoryIndex: 1, tagIndices: [free, cn], icon: "doubao" },
    { title: "Kimi", url: "https://kimi.moonshot.cn", description: "月之暗面推出的智能助手，超长上下文支持", categoryIndex: 1, tagIndices: [free, cn, hot], icon: "kimi" },
    { title: "Gemini", url: "https://gemini.google.com", description: "Google 出品的多模态 AI 助手", categoryIndex: 1, tagIndices: [free, en], icon: "gemini" },
    { title: "DeepSeek", url: "https://chat.deepseek.com", description: "深度求索推出的 AI 助手，推理能力强大", categoryIndex: 1, tagIndices: [free, cn, hot], icon: "deepseek" },

    // 文案写作
    { title: "Jasper", url: "https://www.jasper.ai", description: "AI 营销文案写作工具，帮助创作高质量内容", categoryIndex: 2, tagIndices: [paid, en], icon: "jasper" },
    { title: "Copy.ai", url: "https://www.copy.ai", description: "AI 文案生成器，快速产出营销文案", categoryIndex: 2, tagIndices: [paid, en], icon: "copyai" },
    { title: "秘塔写作猫", url: "https://xiezuocat.com", description: "中文 AI 写作助手，智能润色和续写", categoryIndex: 2, tagIndices: [free, cn], icon: "miwrite" },
    { title: "Writesonic", url: "https://writesonic.com", description: "AI 写作平台，支持博客、广告、社交媒体文案", categoryIndex: 2, tagIndices: [paid, en], icon: "writesonic" },

    // 图像绘画
    { title: "DALL-E 3", url: "https://openai.com/dall-e-3", description: "OpenAI 出品的 AI 图像生成模型", categoryIndex: 3, tagIndices: [paid, en], icon: "dalle" },
    { title: "Stable Diffusion", url: "https://stability.ai", description: "开源 AI 图像生成模型，支持本地部署", categoryIndex: 3, tagIndices: [free, open, en], icon: "sd" },
    { title: "即梦 AI", url: "https://jimeng.jianying.com", description: "字节跳动推出的 AI 绘画工具", categoryIndex: 3, tagIndices: [free, cn], icon: "jimeng" },
    { title: "Leonardo AI", url: "https://leonardo.ai", description: "AI 图像生成平台，专注游戏和设计素材", categoryIndex: 3, tagIndices: [free, en], icon: "leonardo" },
    { title: "通义万相", url: "https://tongyi.aliyun.com/wanxiang", description: "阿里出品的 AI 绘画工具，支持多种风格", categoryIndex: 3, tagIndices: [free, cn], icon: "wanxiang" },

    // 视频相关
    { title: "Sora", url: "https://openai.com/sora", description: "OpenAI 出品的 AI 视频生成工具", categoryIndex: 4, tagIndices: [paid, hot, en], icon: "sora" },
    { title: "Runway", url: "https://runwayml.com", description: "AI 视频编辑和生成平台", categoryIndex: 4, tagIndices: [paid, en], icon: "runway" },
    { title: "剪映", url: "https://www.capcut.cn", description: "字节跳动出品的视频编辑工具，集成 AI 功能", categoryIndex: 4, tagIndices: [free, cn], icon: "capcut" },
    { title: "Pika", url: "https://pika.art", description: "AI 视频生成工具，支持文本和图片转视频", categoryIndex: 4, tagIndices: [paid, en], icon: "pika" },
    { title: "可灵 AI", url: "https://klingai.kuaishou.com", description: "快手推出的 AI 视频生成工具", categoryIndex: 4, tagIndices: [free, cn, hot], icon: "kling" },

    // 音频音乐
    { title: "Suno", url: "https://suno.com", description: "AI 音乐创作平台，输入文字即可生成歌曲", categoryIndex: 5, tagIndices: [free, hot, en], icon: "suno" },
    { title: "Udio", url: "https://www.udio.com", description: "AI 音乐生成工具，创作高品质音乐", categoryIndex: 5, tagIndices: [free, en], icon: "udio" },
    { title: "ElevenLabs", url: "https://elevenlabs.io", description: "AI 语音合成平台，逼真的人声克隆", categoryIndex: 5, tagIndices: [paid, en], icon: "elevenlabs" },

    // 代码编程
    { title: "GitHub", url: "https://github.com", description: "全球最大的代码托管平台", categoryIndex: 6, tagIndices: [free, open, hot, en], icon: "github" },
    { title: "Cursor", url: "https://cursor.sh", description: "AI 驱动的代码编辑器，内置智能补全", categoryIndex: 6, tagIndices: [paid, hot, en], icon: "cursor" },
    { title: "Replit", url: "https://replit.com", description: "在线编程平台，集成 AI 代码助手", categoryIndex: 6, tagIndices: [free, en], icon: "replit" },
    { title: "CodePen", url: "https://codepen.io", description: "在线前端代码编辑器和社区", categoryIndex: 6, tagIndices: [free, en], icon: "codepen" },
    { title: "v0.dev", url: "https://v0.dev", description: "Vercel 出品的 AI 前端生成工具", categoryIndex: 6, tagIndices: [paid, hot, en], icon: "v0" },
    { title: "Bolt.new", url: "https://bolt.new", description: "AI 全栈开发平台，对话式创建应用", categoryIndex: 6, tagIndices: [paid, en], icon: "bolt" },

    // 搜索引擎
    { title: "Perplexity", url: "https://www.perplexity.ai", description: "AI 搜索引擎，精准回答附带来源", categoryIndex: 7, tagIndices: [free, hot, en], icon: "perplexity" },
    { title: "秘塔AI搜索", url: "https://metaso.cn", description: "国产 AI 搜索引擎，深度理解中文", categoryIndex: 7, tagIndices: [free, cn, hot], icon: "metaso" },
    { title: "You.com", url: "https://you.com", description: "AI 搜索引擎，支持多种 AI 模式", categoryIndex: 7, tagIndices: [free, en], icon: "you" },
    { title: "Devv.ai", url: "https://devv.ai", description: "面向开发者的 AI 搜索引擎", categoryIndex: 7, tagIndices: [free, en], icon: "devv" },

    // AI智能体
    { title: "Coze", url: "https://www.coze.com", description: "字节跳动推出的 AI 智能体开发平台", categoryIndex: 8, tagIndices: [free, cn, hot], icon: "coze" },
    { title: "Dify", url: "https://dify.ai", description: "开源 LLM 应用开发平台", categoryIndex: 8, tagIndices: [free, open, en], icon: "dify" },
    { title: "GPTs", url: "https://chat.openai.com/gpts", description: "OpenAI 的自定义 GPT 商店", categoryIndex: 8, tagIndices: [paid, en], icon: "gpts" },
    { title: "FastGPT", url: "https://fastgpt.in", description: "开源 AI 知识库构建平台", categoryIndex: 8, tagIndices: [free, open, cn], icon: "fastgpt" },

    // 效率工具
    { title: "Notion", url: "https://www.notion.so", description: "全能工作空间，笔记、文档、项目管理", categoryIndex: 9, tagIndices: [paid, hot, en], icon: "notion" },
    { title: "飞书", url: "https://www.feishu.cn", description: "字节跳动出品的企业协作平台", categoryIndex: 9, tagIndices: [free, cn, hot], icon: "feishu" },
    { title: "Gamma", url: "https://gamma.app", description: "AI 驱动的演示文稿和文档生成工具", categoryIndex: 9, tagIndices: [paid, en], icon: "gamma" },
    { title: "Otter.ai", url: "https://otter.ai", description: "AI 会议记录和转录工具", categoryIndex: 9, tagIndices: [paid, en], icon: "otter" },

    // 学习资源
    { title: "MDN Web Docs", url: "https://developer.mozilla.org", description: "权威的 Web 开发技术文档", categoryIndex: 10, tagIndices: [free, open, en], icon: "mdn" },
    { title: "freeCodeCamp", url: "https://www.freecodecamp.org", description: "免费的编程学习平台", categoryIndex: 10, tagIndices: [free, open, en], icon: "freecodecamp" },
    { title: "LeetCode", url: "https://leetcode.com", description: "编程面试刷题平台", categoryIndex: 10, tagIndices: [free, en], icon: "leetcode" },
    { title: "极客时间", url: "https://time.geekbang.org", description: "技术人的专属学习平台", categoryIndex: 10, tagIndices: [paid, cn], icon: "geekbang" },

    // 设计资源
    { title: "Figma", url: "https://figma.com", description: "协作设计工具，支持团队实时编辑", categoryIndex: 11, tagIndices: [paid, hot, en], icon: "figma" },
    { title: "Canva", url: "https://www.canva.com", description: "在线设计平台，海量模板一键使用", categoryIndex: 11, tagIndices: [free, en], icon: "canva" },
    { title: "即时设计", url: "https://js.design", description: "国产在线设计工具，中文友好", categoryIndex: 11, tagIndices: [free, cn], icon: "jsshiji" },
    { title: "Dribbble", url: "https://dribbble.com", description: "设计师社区，展示和发现设计作品", categoryIndex: 11, tagIndices: [free, en], icon: "dribbble" },
  ];

  for (const linkData of links) {
    const link = await prisma.link.create({
      data: {
        title: linkData.title,
        url: linkData.url,
        description: linkData.description,
        icon: linkData.icon,
        categoryId: categories[linkData.categoryIndex].id,
        userId: admin.id,
      },
    });

    for (const tagIndex of linkData.tagIndices) {
      await prisma.linkToTag.create({
        data: { linkId: link.id, tagId: tags[tagIndex].id },
      });
    }
  }

  console.log("种子数据创建成功！");
  console.log(`管理员账号: admin@zhouzhou.com / admin123`);
  console.log(`共创建 ${categories.length} 个分类，${links.length} 个链接`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
