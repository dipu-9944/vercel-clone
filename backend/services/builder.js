const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");

const runCommand = (command) => {
  return new Promise((resolve, reject) => {
    console.log(`Executing: ${command}`);
    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error(`Command failed: ${command}\nError: ${stderr}`);
        return reject(new Error(stderr || error.message));
      }
      resolve(stdout);
    });
  });
};

/**
 * Builds the project using Docker and extracts the static assets
 * @param {string} projectId Unique ID for this deployment
 * @param {string} sourceDir Path to the cloned directory
 * @returns {Promise<string>} Path to the deployed assets
 */
const buildProject = async (projectId, sourceDir) => {
  try {
    const builderDockerfile = path.join(__dirname, "..", "..", "builder", "Dockerfile");
    const containerName = `build-${projectId}`;
    const outputDir = path.join(__dirname, "..", "..", "deployments", projectId);

    // 1. Build the Docker image
    // docker build -t build-id -f builder/Dockerfile sourceDir
    await runCommand(`docker build -t ${projectId} -f "${builderDockerfile}" "${sourceDir}"`);

    // 2. Create a container (doesn't start it, just gives us an isolated filesystem)
    await runCommand(`docker create --name ${containerName} ${projectId}`);

    // 3. Extract the build artifacts
    // Most React apps build to 'dist' or 'build'
    // We try 'dist' first, then 'build' if it fails
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    try {
      await runCommand(`docker cp ${containerName}:/app/dist/. "${outputDir}/"`);
    } catch (e) {
      console.log(`Could not find /app/dist. Trying /app/build...`);
      await runCommand(`docker cp ${containerName}:/app/build/. "${outputDir}/"`);
    }

    // 4. Clean up the container and image
    await runCommand(`docker rm -v ${containerName}`);
    await runCommand(`docker rmi ${projectId}`);

    return outputDir;
  } catch (error) {
    throw new Error(`Build pipeline failed: ${error.message}`);
  }
};

module.exports = { buildProject };
