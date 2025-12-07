#Use official Node.js LTS image 

FROM node:20 

#Set production environment 

ENV NODE_ENV=production 

#Create app directory 

WORKDIR /usr/src/app 

#Copy only package.json to install dependencies 

COPY package*.json ./ 

#Install production dependencies only 

RUN npm install --omit=dev 

#Copy application files 

COPY . . 

#Run your CLI app 

CMD ["node", "main.js"] 
