require "rails_helper"

RSpec.describe EmployeeSeeder do
  it "creates the requested number of valid employees" do
    described_class.new(count: 200).call

    expect(Employee.count).to eq(200)
    expect(Employee.all.map(&:valid?)).to all(be(true))
  end

  it "is deterministic for a given seed" do
    described_class.new(count: 50, seed: 7).call
    first_run = Employee.order(:email).pluck(:email, :annual_salary, :country_code, :hire_date)

    Employee.delete_all
    described_class.new(count: 50, seed: 7).call

    expect(Employee.order(:email).pluck(:email, :annual_salary, :country_code, :hire_date)).to eq(first_run)
  end

  it "spreads employees across countries and departments with local currencies" do
    described_class.new(count: 500).call

    expect(Employee.distinct.count(:country_code)).to be >= 8
    expect(Employee.distinct.count(:department)).to be >= 5
    expect(Employee.where(country_code: "IN").pluck(:currency).uniq).to eq([ "INR" ])
  end

  it "replaces existing employees so re-seeding is idempotent" do
    create(:employee)
    described_class.new(count: 10).call
    expect(Employee.count).to eq(10)
  end
end
