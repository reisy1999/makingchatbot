FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY src/ ./src/

# Create data directory
RUN mkdir -p /app/data /app/uploads

# Expose port
EXPOSE 3000

# Start server
CMD ["npm", "start"]
