# Serves the built React app for any non-API browser route, so deep links such
# as /insights work. index.html lives outside public/ so it is never served with
# the long-lived cache headers used for fingerprinted assets.
class FrontendController < ActionController::Base
  def index
    path = Rails.configuration.x.spa_index_path
    return head(:not_found) unless path && File.exist?(path)

    response.headers["Cache-Control"] = "no-cache"
    send_file path, type: "text/html", disposition: "inline"
  end
end
