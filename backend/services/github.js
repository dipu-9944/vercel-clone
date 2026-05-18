const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");

/**
 * Clones a repository into a temporary directory
 * @param {string} repoUrl GitHub repository URL
 * @param {string} projectId Unique ID for this deployment
 * @returns {Promise<string>} Path to the cloned directory
 */
const cloneRepo = (repoUrl, projectId) => {
  return new Promise((resolve, reject) => {
    // We will clone to the /deployments/temp/<projectId> directory
    const tempDir = path.join(__dirname, "..", "..", "deployments", "temp", projectId);
    
    // Ensure parent directory exists
    if (!fs.existsSync(path.join(__dirname, "..", "..", "deployments", "temp"))) {
      fs.mkdirSync(path.join(__dirname, "..", "..", "deployments", "temp"), { recursive: true });
    }

    // Run git clone
    const cloneCmd = `git clone ${repoUrl} ${tempDir}`;
    
    console.log(`Cloning ${repoUrl} to ${tempDir}...`);
    exec(cloneCmd, (error, stdout, stderr) => {
      if (error) {
        console.error(`Git clone error: ${stderr}`);
        return reject(new Error(`Failed to clone repository: ${stderr}`));
      }
      resolve(tempDir);
    });
  });
};

module.exports = { cloneRepo };
