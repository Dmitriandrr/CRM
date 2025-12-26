FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* yarn.lock* pnpm-lock.yaml* ./
RUN npm install --legacy-peer-deps || yarn install || pnpm install
COPY . .
RUN npm run prisma:generate || true
EXPOSE 3000
CMD ["npm","run","dev"]
