FROM nginx:1.31.10-alpine3.24
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY src/ /usr/share/nginx/html/
CMD ["sh", "-c", "echo \"window.APP_CONFIG = { API_URL: '$API_URL', SUPABASE_URL: '$SUPABASE_URL', SUPABASE_PUBLISHABLE_KEY: '$SUPABASE_PUBLISHABLE_KEY' };\" > /usr/share/nginx/html/config.js && exec nginx -g 'daemon off;'"]