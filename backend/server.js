require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const { cloneRepo } = require("./services/github");
const { buildProject } = require("./services/builder");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// In-memory mock database for MVP
const users = [{ email: "test@example.com", password: "password123" }];
const deployments = {};

// 1. Simple Authentication
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email && u.password === password);
  
  if (user) {
    res.json({ token: "fake-jwt-token", user: { email } });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

// 2. Deploy a new GitHub repository
app.post("/api/deploy", async (req, res) => {
  const { repoUrl } = req.body;
  
  if (!repoUrl) {
    return res.status(400).json({ error: "No repository URL provided" });
  }

  // Generate a subdomain-friendly project ID
  const projectId = uuidv4().split("-")[0]; // e.g. 5f9b3a2a
  
  deployments[projectId] = {
    id: projectId,
    repoUrl,
    status: "pending", // pending -> cloning -> building -> deployed | failed
    createdAt: new Date(),
  };

  // Return immediately so the client can start polling
  res.json({ projectId });

  // Run the deployment pipeline asynchronously
  try {
    deployments[projectId].status = "cloning";
    const sourceDir = await cloneRepo(repoUrl, projectId);
    
    deployments[projectId].status = "building";
    await buildProject(projectId, sourceDir);
    
    deployments[projectId].status = "deployed";
    deployments[projectId].url = `http://${projectId}.localhost:3000`; // Assuming nginx runs on 3000 or 80
  } catch (error) {
    console.error(`Deployment failed for ${projectId}:`, error);
    deployments[projectId].status = "failed";
    deployments[projectId].error = error.message;
  }
});

// 3. Get deployment status
app.get("/api/deployments/:id", (req, res) => {
  const { id } = req.params;
  const deployment = deployments[id];
  
  if (!deployment) {
    return res.status(404).json({ error: "Deployment not found" });
  }
  
  res.json(deployment);
});

// Get all deployments
app.get("/api/deployments", (req, res) => {
  res.json(Object.values(deployments));
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
