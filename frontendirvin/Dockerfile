FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_API_SERVICIOS=/servicios-api
ARG VITE_API_COMPLEMENTARIOS=/api
ARG VITE_FRONT_COMPLEMENTARIOS=/complementarios
RUN npm run build

FROM nginx:stable-alpine
ENV NGINX_ENVSUBST_FILTER="^UPSTREAM_"
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/ /usr/share/nginx/html/
EXPOSE 80
