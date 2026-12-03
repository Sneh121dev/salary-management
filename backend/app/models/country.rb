# Read-only catalogue of supported countries, their currency and a fixed USD rate.
# Backed by config/countries.yml rather than a table: the list is small, versioned
# with the code, and never edited by users.
class Country
  CONFIG = YAML.load_file(Rails.root.join("config/countries.yml")).freeze
  RATES_VERSION = CONFIG.fetch("rates_version")

  attr_reader :code, :name, :currency, :usd_rate

  def initialize(code:, name:, currency:, usd_rate:)
    @code = code
    @name = name
    @currency = currency
    @usd_rate = BigDecimal(usd_rate)
    freeze
  end

  ALL = CONFIG.fetch("countries").to_h do |code, attrs|
    [ code, new(code: code, **attrs.symbolize_keys) ]
  end.freeze

  def self.find(code)
    ALL[code.to_s.upcase]
  end

  def self.all
    ALL.values
  end

  def self.codes
    ALL.keys
  end

  # SQL expression converting a local-currency column to USD with the fixed rates.
  def self.usd_sql(column = "annual_salary", country_column = "country_code")
    cases = all.map do |country|
      "WHEN #{ActiveRecord::Base.connection.quote(country.code)} THEN #{country.usd_rate.to_s("F")}::numeric"
    end
    "(#{column} * CASE #{country_column} #{cases.join(" ")} END)"
  end

  def to_usd(amount)
    BigDecimal(amount.to_s) * usd_rate
  end

  def as_json(*)
    { code:, name:, currency:, usd_rate: usd_rate.to_s }
  end
end
