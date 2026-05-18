# Base image for building Node.js/React static sites
FROM node:18-alpine

WORKDIR /app

# The backend will clone the repo into a temp directory and copy/mount it here
COPY . .

# Install dependencies and build
RUN npm install
RUN npm run build

# The output will be in /app/dist or /app/build
# The backend will extract it after the build finishes
