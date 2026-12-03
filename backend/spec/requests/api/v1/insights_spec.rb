require "rails_helper"

RSpec.describe "Insights API" do
  before do
    create(:employee, country_code: "US", job_title: "Engineer", department: "Engineering", annual_salary: 100_000)
    create(:employee, country_code: "IN", job_title: "Engineer", department: "Engineering", annual_salary: 1_500_000)
  end

  let(:json) { response.parsed_body }

  it "GET /api/v1/insights/overview" do
    get "/api/v1/insights/overview"
    expect(response).to have_http_status(:ok)
    expect(json["data"]).to include("headcount" => 2, "countries" => 2)
  end

  it "GET /api/v1/insights/countries" do
    get "/api/v1/insights/countries"
    expect(json["data"].map { _1["country_code"] }).to contain_exactly("US", "IN")
  end

  it "GET /api/v1/insights/countries/:code/job_titles" do
    get "/api/v1/insights/countries/IN/job_titles"
    expect(json["data"]).to eq([
      { "job_title" => "Engineer", "headcount" => 1, "currency" => "INR",
        "min_salary" => 1_500_000.0, "max_salary" => 1_500_000.0, "average_salary" => 1_500_000.0, "median_salary" => 1_500_000.0 }
    ])
  end

  it "returns 404 for an unsupported country" do
    get "/api/v1/insights/countries/XX/job_titles"
    expect(response).to have_http_status(:not_found)
  end

  it "GET /api/v1/insights/departments" do
    get "/api/v1/insights/departments"
    expect(json["data"].first).to include("department" => "Engineering", "headcount" => 2)
  end
end
