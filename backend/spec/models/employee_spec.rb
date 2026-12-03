require "rails_helper"

RSpec.describe Employee do
  subject(:employee) { build(:employee) }

  describe "validations" do
    it { is_expected.to be_valid }

    it { is_expected.to validate_presence_of(:full_name) }
    it { is_expected.to validate_presence_of(:email) }
    it { is_expected.to validate_presence_of(:job_title) }
    it { is_expected.to validate_presence_of(:department) }
    it { is_expected.to validate_presence_of(:hire_date) }
    it { is_expected.to validate_presence_of(:annual_salary) }
    it { is_expected.to validate_length_of(:full_name).is_at_most(120) }

    it "rejects a malformed email" do
      employee.email = "not-an-email"
      expect(employee).not_to be_valid
      expect(employee.errors[:email]).to include("is invalid")
    end

    it "rejects a duplicate email regardless of case" do
      create(:employee, email: "jane@acme.test")
      employee.email = "JANE@acme.test"

      expect(employee).not_to be_valid
      expect(employee.errors[:email]).to include("has already been taken")
    end

    it "rejects an unsupported country" do
      employee.country_code = "XX"
      expect(employee).not_to be_valid
      expect(employee.errors[:country_code]).to include("is not a supported country")
    end

    it "rejects a zero or negative salary" do
      employee.annual_salary = 0
      expect(employee).not_to be_valid
      expect(employee.errors[:annual_salary]).to include("must be greater than 0")
    end

    it "rejects a hire date in the future" do
      employee.hire_date = Date.current + 1
      expect(employee).not_to be_valid
      expect(employee.errors[:hire_date]).to include("can't be in the future")
    end
  end

  describe "normalisation" do
    it "strips whitespace and downcases the email" do
      employee.email = "  Jane.Doe@ACME.test "
      expect(employee.email).to eq("jane.doe@acme.test")
    end

    it "squishes the name, job title and department" do
      employee.full_name = "  Jane   Doe "
      employee.job_title = " Data  Analyst"
      employee.department = "Finance  "

      expect([ employee.full_name, employee.job_title, employee.department ])
        .to eq([ "Jane Doe", "Data Analyst", "Finance" ])
    end

    it "upcases the country code" do
      employee.country_code = "in"
      expect(employee.country_code).to eq("IN")
    end
  end

  describe "currency" do
    it "is derived from the country" do
      employee.country_code = "IN"
      employee.validate
      expect(employee.currency).to eq("INR")
    end

    it "follows the country when it changes" do
      employee = create(:employee, country_code: "US")
      employee.update!(country_code: "GB")
      expect(employee.reload.currency).to eq("GBP")
    end
  end

  describe "#country" do
    it "returns the catalogue entry" do
      expect(build(:employee, country_code: "DE").country.name).to eq("Germany")
    end
  end
end
