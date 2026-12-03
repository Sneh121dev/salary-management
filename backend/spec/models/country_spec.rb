require "rails_helper"

RSpec.describe Country do
  describe ".find" do
    it "returns the country with its name, currency and USD rate" do
      india = Country.find("IN")

      expect(india.name).to eq("India")
      expect(india.currency).to eq("INR")
      expect(india.usd_rate).to be_a(BigDecimal)
    end

    it "is case-insensitive" do
      expect(Country.find("us").code).to eq("US")
    end

    it "returns nil for an unknown code" do
      expect(Country.find("XX")).to be_nil
    end
  end

  describe ".codes" do
    it "lists every supported country code" do
      expect(Country.codes).to include("US", "IN", "GB", "DE")
    end
  end

  describe ".usd_sql" do
    it "converts the salary column to USD in SQL" do
      create(:employee, country_code: "IN", annual_salary: 1_000_000)
      expect(Employee.pick(Arel.sql(Country.usd_sql))).to eq(12_000)
    end
  end

  describe "#to_usd" do
    it "converts a local amount to USD using the fixed rate" do
      expect(Country.find("US").to_usd(100_000)).to eq(100_000)
      expect(Country.find("IN").to_usd(8_500_000)).to eq(BigDecimal("8_500_000") * Country.find("IN").usd_rate)
    end
  end
end
