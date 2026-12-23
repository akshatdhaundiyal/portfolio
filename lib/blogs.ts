import { prisma } from "./prisma";
import { initialBlogs, type InitialBlog } from "./data/initialBlogs";

export interface BlogPost extends InitialBlog {
  id?: string;
  mediumPostId?: string | null;
  mediumUrl?: string | null;
  mediumPublishedAt?: Date | string | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

// Folded into a project page; a stored database copy must not show up in lists
const RETIRED_SLUGS = ["media-chronicle-prd", "nowsentinel-prd"];
// Shown as project subpages, so public lists skip them; the studio still needs them to edit
const SUBPAGE_SLUGS = ["media-chronicle-under-the-hood", "nowsentinel-under-the-hood"];

let isBlogDbAvailable: boolean | null = null;

export async function getAllBlogs(options?: {
  status?: string;
  category?: string;
  search?: string;
  includeSubpages?: boolean;
}): Promise<BlogPost[]> {
  const hidden = options?.includeSubpages ? RETIRED_SLUGS : [...RETIRED_SLUGS, ...SUBPAGE_SLUGS];

  if (isBlogDbAvailable !== false) {
    try {
      const where: any = { slug: { notIn: hidden } };
      if (options?.status) {
        where.status = options.status;
      }
      if (options?.category && options.category !== "All Articles" && options.category !== "All") {
        where.category = options.category;
      }
      if (options?.search) {
        where.OR = [
          { title: { contains: options.search, mode: "insensitive" } },
          { summary: { contains: options.search, mode: "insensitive" } },
          { subtitle: { contains: options.search, mode: "insensitive" } },
        ];
      }

      const dbBlogs = await prisma.blog.findMany({
        where,
        orderBy: { createdAt: "desc" },
      });

      if (dbBlogs.length > 0) {
        isBlogDbAvailable = true;
        return dbBlogs as unknown as BlogPost[];
      }
    } catch (error) {
      isBlogDbAvailable = false;
      console.warn("Blog database query failed or not initialized, using optimized in-memory cache");
    }
  }

  // Fallback to static seed array
  return initialBlogs.filter((b) => {
    if (hidden.includes(b.slug)) return false;
    if (options?.status && b.status !== options.status) return false;
    if (options?.category && options.category !== "All Articles" && options.category !== "All") {
      if (b.category !== options.category) return false;
    }
    if (options?.search) {
      const q = options.search.toLowerCase();
      const match =
        b.title.toLowerCase().includes(q) ||
        b.summary.toLowerCase().includes(q) ||
        (b.subtitle && b.subtitle.toLowerCase().includes(q)) ||
        b.tags.some((t) => t.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });
}

export async function getBlogBySlug(slug: string): Promise<BlogPost | null> {
  if (isBlogDbAvailable !== false) {
    try {
      const blog = await prisma.blog.findUnique({
        where: { slug },
      });
      if (blog) return blog as unknown as BlogPost;
    } catch (error) {
      isBlogDbAvailable = false;
      console.warn("Database fetch failed for slug, checking fallback dataset:", slug);
    }
  }

  const fallback = initialBlogs.find((b) => b.slug === slug);
  return fallback || null;
}
