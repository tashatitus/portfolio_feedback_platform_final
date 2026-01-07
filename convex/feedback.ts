import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getByPortfolio = query({
  args: { portfolioId: v.id("portfolios") },
  handler: async (ctx, args) => {
    const feedback = await ctx.db
      .query("feedback")
      .withIndex("by_portfolio", (q) => q.eq("portfolioId", args.portfolioId))
      .order("desc")
      .collect();

    return Promise.all(
      feedback.map(async (item) => {
        const author = await ctx.db.get(item.authorId);
        return {
          ...item,
          authorName: author?.name || "Anonymous",
        };
      })
    );
  },
});

export const create = mutation({
  args: {
    portfolioId: v.id("portfolios"),
    comment: v.string(),
    rating: v.number(),
    category: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    // Create feedback
    const feedbackId = await ctx.db.insert("feedback", {
      ...args,
      authorId: userId,
    });

    // Update portfolio average rating
    await updatePortfolioRating(ctx, args.portfolioId);

    return feedbackId;
  },
});

async function updatePortfolioRating(ctx: any, portfolioId: any) {
  const allFeedback = await ctx.db
    .query("feedback")
    .withIndex("by_portfolio", (q: any) => q.eq("portfolioId", portfolioId))
    .collect();

  if (allFeedback.length > 0) {
    const averageRating =
      allFeedback.reduce((sum: number, item: any) => sum + item.rating, 0) /
      allFeedback.length;

    await ctx.db.patch(portfolioId, {
      averageRating: Math.round(averageRating * 10) / 10,
    });
  }
}
