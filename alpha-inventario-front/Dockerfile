FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_API_SERVICIOS=/servicios-api
ARG VITE_API_COMPLEMENTARIOS=/api
ARG VITE_FRONT_COMPLEMENTARIOS=/complementarios
ARG VITE_FRONT_SERVICIOS=/
ARG VITE_CSRF_COOKIE_COMPLEMENTARIOS=ALBERTO-XSRF-TOKEN
RUN npm run build

FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ /usr/share/nginx/html/complementarios/
EXPOSE 80
