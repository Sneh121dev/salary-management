require "rails_helper"

RSpec.describe "Frontend fallback" do
  let(:index) { Rails.root.join("tmp/spec_spa_index.html") }

  before do
    File.write(index, "<!doctype html><div id=root></div>")
    allow(Rails.configuration.x).to receive(:spa_index_path).and_return(index)
  end

  after { FileUtils.rm_f(index) }

  it "serves the React app for client-side routes, uncached" do
    get "/insights", headers: { "Accept" => "text/html" }

    expect(response).to have_http_status(:ok)
    expect(response.body).to include('<div id=root>')
    expect(response.headers["Cache-Control"]).to include("no-cache")
  end

  it "serves the React app at the root" do
    get "/", headers: { "Accept" => "text/html" }
    expect(response.body).to include('<div id=root>')
  end

  it "does not swallow unknown API paths" do
    get "/api/v1/nope"
    expect(response).to have_http_status(:not_found)
    expect(response.body).not_to include('<div id=root>')
  end

  it "returns 404 when the frontend has not been built" do
    FileUtils.rm_f(index)
    get "/employees", headers: { "Accept" => "text/html" }
    expect(response).to have_http_status(:not_found)
  end
end
