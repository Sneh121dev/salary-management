require "rails_helper"

RSpec.describe "Lookups API" do
  it "returns countries, departments and job titles for filters and forms" do
    create(:employee, department: "Sales", job_title: "Account Executive")
    create(:employee, department: "Engineering", job_title: "Engineer")
    create(:employee, department: "Sales", job_title: "Engineer")

    get "/api/v1/lookups"

    json = response.parsed_body
    expect(response).to have_http_status(:ok)
    expect(json["countries"]).to include({ "code" => "IN", "name" => "India", "currency" => "INR", "usd_rate" => "0.012" })
    expect(json["departments"]).to eq([ "Engineering", "Sales" ])
    expect(json["job_titles"]).to eq([ "Account Executive", "Engineer" ])
    expect(json["rates_version"]).to eq(Country::RATES_VERSION)
  end
end
