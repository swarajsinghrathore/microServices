# FROM node:20-alpine

# WORKDIR /app

# COPY package*.json ./
# RUN npm install --omit=dev

# COPY . .

# EXPOSE 3002

# CMD ["node", "src/index.js"]

FROM node 

ENV MONGO_DB_USERNAME=admin\
    MONGO_DB_PWD=qwerty

RUN mkdir -p ecommerce-service

COPY . /ecommerce-service
WORKDIR /ecommerce-service

CMD ["node", "/ecommerce-service/src/index.js"]