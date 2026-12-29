# Keep this version equal to "playwright" in package.json: the image contains the matching browser
FROM mcr.microsoft.com/playwright:v1.61.1-noble

WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts

COPY . .
RUN mkdir -p screenshots && chown pwuser screenshots

USER pwuser
EXPOSE 10000
CMD ["node", "index.js"]
