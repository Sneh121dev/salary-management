require "rails_helper"

RSpec.describe EmployeeSearch do
  def names(params)
    described_class.new(params).results.map(&:full_name)
  end

  let!(:alice) { create(:employee, full_name: "Alice Smith", email: "alice@acme.test", country_code: "US", department: "Engineering", job_title: "Engineer", annual_salary: 120_000, hire_date: Date.new(2020, 1, 1)) }
  let!(:bob)   { create(:employee, full_name: "Bob Jones", email: "bob@acme.test", country_code: "IN", department: "Sales", job_title: "Account Executive", annual_salary: 2_000_000, hire_date: Date.new(2023, 6, 1)) }
  let!(:carol) { create(:employee, full_name: "Carol White", email: "carol.w@acme.test", country_code: "US", department: "Sales", job_title: "Account Executive", annual_salary: 90_000, hire_date: Date.new(2021, 3, 15)) }

  it "sorts by name ascending by default" do
    expect(names({})).to eq([ "Alice Smith", "Bob Jones", "Carol White" ])
  end

  it "searches name and email case-insensitively" do
    expect(names(q: "jones")).to eq([ "Bob Jones" ])
    expect(names(q: "CAROL.W@")).to eq([ "Carol White" ])
  end

  it "treats LIKE wildcards in the search term literally" do
    expect(names(q: "%")).to be_empty
  end

  it "filters by country, department and job title" do
    expect(names(country: "us")).to eq([ "Alice Smith", "Carol White" ])
    expect(names(department: "Sales")).to eq([ "Bob Jones", "Carol White" ])
    expect(names(country: "US", job_title: "Account Executive")).to eq([ "Carol White" ])
  end

  it "sorts by salary, hire date and name in either direction" do
    expect(names(sort: "hire_date", direction: "desc")).to eq([ "Bob Jones", "Carol White", "Alice Smith" ])
    expect(names(sort: "full_name", direction: "desc")).to eq([ "Carol White", "Bob Jones", "Alice Smith" ])
    expect(names(sort: "annual_salary", direction: "asc")).to eq([ "Bob Jones", "Carol White", "Alice Smith" ])
  end

  it "sorts salary by USD equivalent so currencies compare fairly" do
    # Bob: 2,000,000 INR = 24,000 USD; Carol 90,000 USD; Alice 120,000 USD
    expect(names(sort: "annual_salary", direction: "desc")).to eq([ "Alice Smith", "Carol White", "Bob Jones" ])
  end

  it "ignores unknown sort columns and directions" do
    expect(names(sort: "id; DROP TABLE employees", direction: "sideways")).to eq([ "Alice Smith", "Bob Jones", "Carol White" ])
  end

  describe "pagination" do
    it "paginates and reports totals" do
      search = described_class.new(page: 2, per_page: 2)

      expect(search.results.map(&:full_name)).to eq([ "Carol White" ])
      expect(search.meta).to eq(page: 2, per_page: 2, total: 3, total_pages: 2)
    end

    it "clamps page and per_page to sane bounds" do
      search = described_class.new(page: -1, per_page: 10_000)
      expect(search.meta).to include(page: 1, per_page: 100)
    end
  end
end
