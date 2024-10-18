# Use an official Node.js image as the base image
FROM node:20-alpine

# Install dependencies required to build native modules
RUN apk add --no-cache python3 make g++ 

# Set the working directory inside the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json to the container
COPY package*.json ./




# Copy the rest of the application code to the container
COPY . .

# Build the TypeScript code
# Install app dependencies
RUN npm install
# RUN npm run build

# Expose the port your app runs on (if applicable)
# EXPOSE 3000

# Command to start the application
CMD ["npm", "run serve"]
