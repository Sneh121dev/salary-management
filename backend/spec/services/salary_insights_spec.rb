require "rails_helper"

RSpec.describe SalaryInsights do
  subject(:insights) { described_class.new }

  # Hand-calculated fixture:
  #   US (USD, rate 1.0):  Engineer 100k, 120k, 200k (Engineering); Sales Rep 60k (Sales)
  #   IN (INR, rate 0.012): Engineer 1.5M, 2.5M (Engineering)
  before do
    create(:employee, country_code: "US", job_title: "Engineer", department: "Engineering", annual_salary: 100_000)
    create(:employee, country_code: "US", job_title: "Engineer", department: "Engineering", annual_salary: 120_000)
    create(:employee, country_code: "US", job_title: "Engineer", department: "Engineering", annual_salary: 200_000)
    create(:employee, country_code: "US", job_title: "Sales Rep", department: "Sales", annual_salary: 60_000)
    create(:employee, country_code: "IN", job_title: "Engineer", department: "Engineering", annual_salary: 1_500_000)
    create(:employee, country_code: "IN", job_title: "Engineer", department: "Engineering", annual_salary: 2_500_000)
  end

  describe "#overview" do
    it "summarises the whole organisation in USD" do
      # USD salaries: 100k, 120k, 200k, 60k, 18k, 30k  -> sorted 18k 30k 60k 100k 120k 200k
      expect(insights.overview).to eq(
        headcount: 6,
        countries: 2,
        departments: 2,
        total_payroll_usd: 528_000.0,
        average_salary_usd: 88_000.0,
        median_salary_usd: 80_000.0,
        rates_version: Country::RATES_VERSION
      )
    end
  end

  describe "#by_country" do
    it "reports headcount and min/max/avg/median in local currency, largest first" do
      expect(insights.by_country).to eq([
        { country_code: "US", country_name: "United States", currency: "USD", headcount: 4,
          min_salary: 60_000.0, max_salary: 200_000.0, average_salary: 120_000.0, median_salary: 110_000.0,
          average_salary_usd: 120_000.0, total_payroll_usd: 480_000.0 },
        { country_code: "IN", country_name: "India", currency: "INR", headcount: 2,
          min_salary: 1_500_000.0, max_salary: 2_500_000.0, average_salary: 2_000_000.0, median_salary: 2_000_000.0,
          average_salary_usd: 24_000.0, total_payroll_usd: 48_000.0 }
      ])
    end
  end

  describe "#by_job_title" do
    it "reports pay per job title within one country" do
      expect(insights.by_job_title("us")).to eq([
        { job_title: "Engineer", headcount: 3, currency: "USD",
          min_salary: 100_000.0, max_salary: 200_000.0, average_salary: 140_000.0, median_salary: 120_000.0 },
        { job_title: "Sales Rep", headcount: 1, currency: "USD",
          min_salary: 60_000.0, max_salary: 60_000.0, average_salary: 60_000.0, median_salary: 60_000.0 }
      ])
    end

    it "returns nothing for an unknown country" do
      expect(insights.by_job_title("XX")).to eq([])
    end
  end

  describe "#by_department" do
    it "reports headcount and average salary in USD" do
      # Engineering USD: 100k, 120k, 200k, 18k, 30k -> avg 93.6k
      expect(insights.by_department).to eq([
        { department: "Engineering", headcount: 5, average_salary_usd: 93_600.0, total_payroll_usd: 468_000.0 },
        { department: "Sales", headcount: 1, average_salary_usd: 60_000.0, total_payroll_usd: 60_000.0 }
      ])
    end
  end

  it "handles an empty organisation" do
    Employee.delete_all
    expect(insights.overview).to include(headcount: 0, total_payroll_usd: 0.0, median_salary_usd: nil)
    expect(insights.by_country).to eq([])
  end
end
