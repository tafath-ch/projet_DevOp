# ---- Stage 1: Build ----
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Use Nginx's same-origin API proxy in the production image.
ENV VITE_API_URL=/api
RUN npm run build

# ---- Stage 2: Serve with Nginx ----
FROM nginx:alpine
# Custom nginx config to proxy /api to backend
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
