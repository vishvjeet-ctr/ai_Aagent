FROM node

WORKDIR /app

COPY server.js server.js
COPY package.json package.json
COPY package-lock.json package-lock.json
COPY .env .env

RUN npm install

CMD [ "node","server.js" ]