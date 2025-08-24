# FROM node:20-alpine
# WORKDIR /app
# COPY package*.json ./
# RUN npm install
# COPY . .
# CMD ["node", "src/index.js"]



FROM node 

ENV MONGO_DB_USERNAME=admin\
    MONGO_DB_PWD=qwerty

RUN mkdir -p notification-service

COPY . /notification-service
WORKDIR /notification-service

CMD ["node", "/notification-service/src/index.js"]