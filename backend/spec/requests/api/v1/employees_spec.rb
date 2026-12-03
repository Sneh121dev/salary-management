require "rails_helper"

RSpec.describe "Employees API" do
  let(:json) { response.parsed_body }

  let(:valid_attributes) do
    {
      full_name: "Priya Sharma",
      email: "priya@acme.test",
      job_title: "Data Analyst",
      department: "Finance",
      country_code: "IN",
      annual_salary: "1800000",
      hire_date: "2024-04-01"
    }
  end

  describe "GET /api/v1/employees" do
    it "returns a page of employees with pagination meta" do
      create_list(:employee, 3)

      get "/api/v1/employees", params: { per_page: 2 }

      expect(response).to have_http_status(:ok)
      expect(json["data"].size).to eq(2)
      expect(json["meta"]).to eq("page" => 1, "per_page" => 2, "total" => 3, "total_pages" => 2)
    end

    it "serialises each employee with its currency and country name" do
      create(:employee, full_name: "Hans Müller", country_code: "DE", annual_salary: 75_000)

      get "/api/v1/employees"

      expect(json["data"].first).to include(
        "full_name" => "Hans Müller",
        "country_code" => "DE",
        "country_name" => "Germany",
        "currency" => "EUR",
        "annual_salary" => "75000.0"
      )
    end

    it "applies search, filters and sort" do
      create(:employee, full_name: "Ana Lopez", country_code: "MX")
      create(:employee, full_name: "Ana Bell", country_code: "US")

      get "/api/v1/employees", params: { q: "ana", country: "MX" }

      expect(json["data"].map { _1["full_name"] }).to eq([ "Ana Lopez" ])
    end
  end

  describe "GET /api/v1/employees/:id" do
    it "returns the employee" do
      employee = create(:employee)
      get "/api/v1/employees/#{employee.id}"

      expect(response).to have_http_status(:ok)
      expect(json["data"]["id"]).to eq(employee.id)
    end

    it "returns 404 for a missing employee" do
      get "/api/v1/employees/0"

      expect(response).to have_http_status(:not_found)
      expect(json["error"]).to eq("Employee not found")
    end
  end

  describe "POST /api/v1/employees" do
    it "creates an employee and derives the currency" do
      expect {
        post "/api/v1/employees", params: { employee: valid_attributes }, as: :json
      }.to change(Employee, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(json["data"]).to include("email" => "priya@acme.test", "currency" => "INR")
    end

    it "returns field errors for invalid input" do
      post "/api/v1/employees", params: { employee: valid_attributes.merge(email: "bad", annual_salary: -5) }, as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(json["errors"]["email"]).to include("is invalid")
      expect(json["errors"]["annual_salary"]).to include("must be greater than 0")
    end

    it "ignores attributes that are not permitted" do
      post "/api/v1/employees", params: { employee: valid_attributes.merge(currency: "USD") }, as: :json
      expect(json["data"]["currency"]).to eq("INR")
    end

    it "returns 400 when the employee payload is missing" do
      post "/api/v1/employees", params: {}, as: :json
      expect(response).to have_http_status(:bad_request)
    end
  end

  describe "PATCH /api/v1/employees/:id" do
    it "updates the employee" do
      employee = create(:employee, annual_salary: 100_000)

      patch "/api/v1/employees/#{employee.id}", params: { employee: { annual_salary: 110_000 } }, as: :json

      expect(response).to have_http_status(:ok)
      expect(employee.reload.annual_salary).to eq(110_000)
    end

    it "returns field errors for invalid input" do
      employee = create(:employee)
      patch "/api/v1/employees/#{employee.id}", params: { employee: { full_name: "" } }, as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(json["errors"]["full_name"]).to include("can't be blank")
    end
  end

  describe "DELETE /api/v1/employees/:id" do
    it "deletes the employee" do
      employee = create(:employee)

      expect { delete "/api/v1/employees/#{employee.id}" }.to change(Employee, :count).by(-1)
      expect(response).to have_http_status(:no_content)
    end
  end
end
