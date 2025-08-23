FROM node 

ENV MONGO_DB_USERNAME=admin\
    MONGO_DB_PWD=qwerty

RUN mkdir -p auth-service

COPY . /auth-service
WORKDIR /auth-service

CMD ["node", "/auth-service/src/index.js"]
