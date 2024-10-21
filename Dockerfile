# Use an official Node.js image as the base image
FROM node:22-alpine

# Install dependencies required to build native modules
# RUN apk add --no-cache python3 make g++

# Set the working directory inside the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json to the container
COPY package*.json ./

ENV NODE_OPTIONS="--max-old-space-size=8192"

# Install app dependencies before copying the rest of the files to leverage Docker cache
RUN yarn install && npm install typescript -g

# Copy the rest of the application code to the container
COPY . .

RUN ls -al /usr/src/app

# Build the TypeScript code
# Ensure tsconfig.json and source files are properly copied
RUN npm run build

# Expose the port your app runs on (if applicable)
# EXPOSE 3000

# Command to start the application
CMD ["npm", "start"]
