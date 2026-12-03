class Employee < ApplicationRecord
  EMAIL_FORMAT = /\A[^@\s]+@[^@\s]+\.[^@\s]+\z/

  normalizes :email, with: ->(email) { email.strip.downcase }
  normalizes :full_name, :job_title, :department, with: ->(value) { value.squish }
  normalizes :country_code, with: ->(code) { code.strip.upcase }

  before_validation :assign_currency

  validates :full_name, presence: true, length: { maximum: 120 }
  validates :email, presence: true, format: { with: EMAIL_FORMAT }, uniqueness: { case_sensitive: false }
  validates :job_title, :department, presence: true, length: { maximum: 100 }
  validates :country_code, inclusion: { in: ->(_) { Country.codes }, message: "is not a supported country" }
  validates :annual_salary, presence: true, numericality: { greater_than: 0, less_than: 10**12 }
  validates :hire_date, presence: true
  validate :hire_date_not_in_future

  def country
    Country.find(country_code)
  end

  private

  def assign_currency
    self.currency = country&.currency
  end

  def hire_date_not_in_future
    errors.add(:hire_date, "can't be in the future") if hire_date&.future?
  end
end
