
FROM node:18


WORKDIR /app

#
COPY package*.json ./


RUN npm install

# Copiamos todo el proyecto
COPY . .

# Puerto 
EXPOSE 3000

#  arrancar la app
CMD ["node", "server.js"]
