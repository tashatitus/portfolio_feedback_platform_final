import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

interface Portfolio {
  _id: Id<"portfolios">;
  title: string;
  description: string;
  author: string;
  fileUrl?: string | null;
}

interface FeedbackModalProps {
  portfolio: Portfolio;
  onClose: () => void;
}

export function FeedbackModal({ portfolio, onClose }: FeedbackModalProps) {
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState("design");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const feedback = useQuery(api.feedback.getByPortfolio, { portfolioId: portfolio._id });
  const createFeedback = useMutation(api.feedback.create);

  const categories = [
    { value: "design", label: "Design" },
    { value: "usability", label: "Usability" },
    { value: "content", label: "Content" },
    { value: "technical", label: "Technical" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setIsSubmitting(true);
    try {
      await createFeedback({
        portfolioId: portfolio._id,
        comment: comment.trim(),
        rating,
        category,
      });
      setComment("");
      setRating(5);
      toast.success("Feedback submitted successfully!");
    } catch (error) {
      toast.error("Failed to submit feedback");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (currentRating: number, interactive = false) => {
    return Array.from({ length: 5 }, (_, i) => (
      <button
        key={i}
        type={interactive ? "button" : undefined}
        onClick={interactive ? () => setRating(i + 1) : undefined}
        className={`text-lg ${
          i < currentRating ? "text-yellow-400" : "text-gray-300"
        } ${interactive ? "hover:text-yellow-400 cursor-pointer" : ""}`}
        disabled={!interactive}
      >
        ★
      </button>
    ));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex">
          {/* Portfolio Preview */}
          <div className="w-1/2 bg-gray-50 p-6">
            <div className="mb-4">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {portfolio.title}
              </h3>
              <p className="text-gray-600 text-sm">by {portfolio.author}</p>
            </div>
            
            {portfolio.fileUrl && (
              <div className="aspect-video bg-white rounded-lg overflow-hidden mb-4">
                <img
                  src={portfolio.fileUrl}
                  alt={portfolio.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            
            <p className="text-gray-700 text-sm">{portfolio.description}</p>
          </div>

          {/* Feedback Section */}
          <div className="w-1/2 p-6 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Feedback</h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 text-xl"
              >
                ×
              </button>
            </div>

            {/* Feedback Form */}
            <form onSubmit={handleSubmit} className="mb-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rating
                </label>
                <div className="flex items-center gap-1">
                  {renderStars(rating, true)}
                  <span className="ml-2 text-sm text-gray-600">({rating}/5)</span>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comment
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts and suggestions..."
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !comment.trim()}
                className="w-full px-4 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? "Submitting..." : "Submit Feedback"}
              </button>
            </form>

            {/* Existing Feedback */}
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Previous Feedback</h3>
              {feedback === undefined ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mx-auto"></div>
                </div>
              ) : feedback.length === 0 ? (
                <p className="text-gray-500 text-sm">No feedback yet. Be the first!</p>
              ) : (
                feedback.map((item) => (
                  <div key={item._id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm text-gray-900">
                          {item.authorName}
                        </span>
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">
                          {item.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        {renderStars(item.rating)}
                      </div>
                    </div>
                    <p className="text-gray-700 text-sm">{item.comment}</p>
                    <p className="text-gray-500 text-xs mt-2">
                      {new Date(item._creationTime).toLocaleDateString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
