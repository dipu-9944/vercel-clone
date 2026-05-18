"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type DeploymentData = {
  id: string;
  repoUrl: string;
  status: "pending" | "cloning" | "building" | "deployed" | "failed";
  createdAt: string;
  url?: string;
  error?: string;
};

export default function Dashboard() {
  const router = useRouter();
  const [repoUrl, setRepoUrl] = useState("");
  const [deployments, setDeployments] = useState<DeploymentData[]>([]);
  const [isDeploying, setIsDeploying] = useState(false);
  const [error, setError] = useState("");

  const fetchDeployments = async () => {
    try {
      const res = await fetch("http://localhost:3001/api/deployments");
      if (res.ok) {
        const data = await res.json();
        // Sort by newest first
        setDeployments(data.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      }
    } catch (err) {
      console.error("Failed to fetch deployments");
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("vercel_token");
    if (!token) {
      router.push("/login");
      return;
    }

    fetchDeployments();
    
    // Poll for updates every 3 seconds
    const interval = setInterval(fetchDeployments, 3000);
    return () => clearInterval(interval);
  }, [router]);

  const handleDeploy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl) return;
    
    setIsDeploying(true);
    setError("");

    try {
      const res = await fetch("http://localhost:3001/api/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.error || "Deployment failed to start");
      } else {
        setRepoUrl("");
        fetchDeployments();
      }
    } catch (err) {
      setError("Network error while starting deployment");
    } finally {
      setIsDeploying(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "deployed": return "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";
      case "failed": return "text-red-400 bg-red-400/10 border-red-400/20";
      default: return "text-amber-400 bg-amber-400/10 border-amber-400/20";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending": return "Queued";
      case "cloning": return "Cloning Repo...";
      case "building": return "Building Pipeline...";
      case "deployed": return "Ready";
      case "failed": return "Error";
      default: return status;
    }
  };

  return (
    <div className="max-w-5xl mx-auto w-full p-6 py-12">
      <div className="flex items-center justify-between mb-10">
        <h1 className="text-3xl font-bold tracking-tight">Deployments</h1>
        <button 
          onClick={() => {
            localStorage.removeItem("vercel_token");
            router.push("/login");
          }}
          className="text-sm text-zinc-400 hover:text-white transition-colors"
        >
          Sign Out
        </button>
      </div>

      <div className="mb-12">
        <form onSubmit={handleDeploy} className="flex gap-4">
          <input
            type="url"
            required
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="https://github.com/username/repository"
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors focus:ring-1 focus:ring-primary"
            disabled={isDeploying}
          />
          <button
            type="submit"
            disabled={isDeploying || !repoUrl}
            className="px-6 py-3 bg-white text-black font-medium rounded-lg hover:bg-zinc-200 transition-colors disabled:opacity-50"
          >
            {isDeploying ? "Starting..." : "Deploy Repository"}
          </button>
        </form>
        {error && <p className="text-red-400 mt-2 text-sm">{error}</p>}
      </div>

      {deployments.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-zinc-800 rounded-xl">
          <h3 className="text-xl font-medium mb-2 text-zinc-300">No deployments yet</h3>
          <p className="text-zinc-500">Connect a GitHub repository to get started</p>
        </div>
      ) : (
        <div className="space-y-4">
          {deployments.map((dep) => (
            <div key={dep.id} className="auth-card p-6 rounded-xl flex items-center justify-between group">
              <div className="flex-1 min-w-0 pr-4">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-lg truncate">
                    {dep.repoUrl.split('/').slice(-1)[0]}
                  </h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(dep.status)}`}>
                    {getStatusText(dep.status)}
                  </span>
                </div>
                
                <div className="flex items-center gap-4 text-sm text-zinc-400">
                  <span className="truncate max-w-xs">{dep.repoUrl}</span>
                  <span>•</span>
                  <span>{new Date(dep.createdAt).toLocaleDateString()}</span>
                  <span>•</span>
                  <span className="font-mono text-xs">{dep.id}</span>
                </div>
                
                {dep.error && (
                  <div className="mt-3 text-sm text-red-400 bg-red-400/10 px-3 py-2 rounded border border-red-400/20">
                    {dep.error}
                  </div>
                )}
              </div>
              
              <div className="flex flex-col items-end gap-3">
                {dep.url && dep.status === "deployed" ? (
                  <a
                    href={dep.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-sm font-medium rounded-lg transition-colors inline-block"
                  >
                    Visit Site ↗
                  </a>
                ) : (
                  <div className="h-9"></div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
