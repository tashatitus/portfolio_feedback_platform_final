import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: {
    category: v.optional(v.string()),
    search: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let portfolios;

    if (args.search && args.category) {
      portfolios = await ctx.db
        .query("portfolios")
        .withSearchIndex("search_portfolios", (q) =>
          q.search("title", args.search!).eq("category", args.category!).eq("status", "published")
        )
        .take(20);
    } else if (args.search) {
      portfolios = await ctx.db
        .query("portfolios")
        .withSearchIndex("search_portfolios", (q) =>
          q.search("title", args.search!).eq("status", "published")
        )
        .take(20);
    } else if (args.category) {
      portfolios = await ctx.db
        .query("portfolios")
        .withIndex("by_category", (q) => q.eq("category", args.category!))
        .order("desc")
        .take(20);
    } else {
      portfolios = await ctx.db
        .query("portfolios")
        .withIndex("by_status", (q) => q.eq("status", "published"))
        .order("desc")
        .take(20);
    }

    return Promise.all(
      portfolios.map(async (portfolio: any) => {
        const author = await ctx.db.get(portfolio.authorId);
        const fileUrl = portfolio.fileId
          ? await ctx.storage.getUrl(portfolio.fileId)
          : null;

        return {
          ...portfolio,
          author: (author as any)?.name || "Anonymous",
          fileUrl,
        };
      })
    );
  },
});

export const getById = query({
  args: { portfolioId: v.id("portfolios") },
  handler: async (ctx, args) => {
    const portfolio = await ctx.db.get(args.portfolioId);
    if (!portfolio) return null;

    const author = await ctx.db.get(portfolio.authorId);
    const fileUrl = portfolio.fileId
      ? await ctx.storage.getUrl(portfolio.fileId)
      : null;

    return {
      ...portfolio,
      author: (author as any)?.name || "Anonymous",
      fileUrl,
    };
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    category: v.string(),
    tags: v.array(v.string()),
    fileId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    return await ctx.db.insert("portfolios", {
      ...args,
      authorId: userId,
      status: "published",
      averageRating: 0,
      totalVotes: 0,
    });
  },
});

export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");
    
    return await ctx.storage.generateUploadUrl();
  },
});

export const myPortfolios = query({
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const portfolios = await ctx.db
      .query("portfolios")
      .withIndex("by_author", (q) => q.eq("authorId", userId))
      .order("desc")
      .collect();

    return Promise.all(
      portfolios.map(async (portfolio: any) => {
        const fileUrl = portfolio.fileId
          ? await ctx.storage.getUrl(portfolio.fileId)
          : null;
        return { ...portfolio, fileUrl };
      })
    );
  },
});
