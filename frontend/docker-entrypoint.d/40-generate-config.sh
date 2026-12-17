#!/bin/sh
set -eu

# Fail fast with a clear message if API_URL is missing
: "${API_URL:?API_URL must be set}"

cat > /usr/share/nginx/html/config.js <<EOF
window.APP_CONFIG = { API_URL: '${API_URL}' };
EOF