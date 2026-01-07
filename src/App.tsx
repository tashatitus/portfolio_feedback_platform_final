import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { PortfolioList } from "./components/PortfolioList";
import { UploadPortfolio } from "./components/UploadPortfolio";
import { useState } from "react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"browse" | "upload" | "my-portfolios">("browse");

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-purple-600">Portfolio Feedback</h1>
          <div className="flex items-center gap-4">
            <Authenticated>
              <nav className="flex gap-2">
                <button
                  onClick={() => setActiveTab("browse")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === "browse"
                      ? "bg-purple-100 text-purple-700"
                      : "text-gray-600 hover:text-purple-600"
                  }`}
                >
                  Browse
                </button>
                <button
                  onClick={() => setActiveTab("upload")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === "upload"
                      ? "bg-purple-100 text-purple-700"
                      : "text-gray-600 hover:text-purple-600"
                  }`}
                >
                  Upload
                </button>
                <button
                  onClick={() => setActiveTab("my-portfolios")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === "my-portfolios"
                      ? "bg-purple-100 text-purple-700"
                      : "text-gray-600 hover:text-purple-600"
                  }`}
                >
                  My Portfolios
                </button>
              </nav>
            </Authenticated>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Content activeTab={activeTab} />
      </main>
      <Toaster />
    </div>
  );
}

function Content({ activeTab }: { activeTab: string }) {
  const loggedInUser = useQuery(api.auth.loggedInUser);

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Unauthenticated>
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Welcome to Portfolio Feedback
            </h2>
            <p className="text-gray-600">
              Share your portfolio, get valuable feedback, and help others improve their work.
            </p>
          </div>
          <SignInForm />
        </div>
      </Unauthenticated>

      <Authenticated>
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {loggedInUser?.name || loggedInUser?.email}!
          </h2>
          <p className="text-gray-600">
            {activeTab === "browse" && "Discover amazing portfolios and provide feedback"}
            {activeTab === "upload" && "Share your portfolio with the community"}
            {activeTab === "my-portfolios" && "Manage your uploaded portfolios"}
          </p>
        </div>

        {activeTab === "browse" && <PortfolioList />}
        {activeTab === "upload" && <UploadPortfolio />}
        {activeTab === "my-portfolios" && <PortfolioList showMyPortfolios />}
      </Authenticated>
    </div>
  );
}
