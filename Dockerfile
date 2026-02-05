FROM node:20

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install

COPY . .

# Increase the memory limit for the build process
ENV NODE_OPTIONS="--max-old-space-size=4096"

RUN npm run build

EXPOSE 4006

CMD ["npm", "run", "start:prod"]
