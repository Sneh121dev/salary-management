# Allow the React frontend (served from a different origin in development)
# to call the API. Origins are configured via ENV so production can be locked
# down without a code change.
allowed_origins = ENV.fetch("CORS_ORIGINS", "http://localhost:5173").split(",").map(&:strip)

Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins(*allowed_origins)

    resource "/api/*",
      headers: :any,
      methods: %i[get post patch put delete options head]
  end
end
