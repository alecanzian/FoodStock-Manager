# Pinned image
FROM nginx:1.31.11-alpine3.24@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8

# Railway assigns the port at runtime through PORT, so this is informational only
EXPOSE 8080

# Copied into the templates folder so the image fills in ${PORT} at startup
COPY default.conf.template /etc/nginx/templates/default.conf.template
COPY src/ /usr/share/nginx/html/
COPY docker-entrypoint.d/ /docker-entrypoint.d/

# The official entrypoint executes the scripts in this folder at startup
RUN chmod +x /docker-entrypoint.d/*.sh