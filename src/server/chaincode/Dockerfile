#
# SPDX-License-Identifier: Apache-2.0
#
FROM node:lts

WORKDIR /usr/src/app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY documentVerification.js ./
COPY docker/docker-entrypoint.sh /usr/src/app/docker-entrypoint.sh

RUN chmod +x /usr/src/app/docker-entrypoint.sh

ENV NODE_ENV=production
EXPOSE 9999

ENTRYPOINT ["/usr/src/app/docker-entrypoint.sh"]
