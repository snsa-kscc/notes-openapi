# Browsers may call the API only from the web app's origin(s).
# Set WEB_ORIGINS="https://app.example.com,https://admin.example.com" in production.
Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins(*ENV.fetch("WEB_ORIGINS", "http://localhost:3001").split(","))
    resource "*", headers: :any, methods: %i[get post delete options]
  end
end
