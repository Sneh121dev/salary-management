# Salary aggregates for the insights screen, computed in SQL.
#
# Per-country and per-job-title figures stay in local currency (comparing pay
# within a market). Org-wide and per-department figures are converted to USD
# with the fixed rates in config/countries.yml.
class SalaryInsights
  def overview
    row = Employee.pick(
      Arel.sql("COUNT(*)"),
      Arel.sql("COUNT(DISTINCT country_code)"),
      Arel.sql("COUNT(DISTINCT department)"),
      Arel.sql("COALESCE(SUM(#{usd_salary}), 0)"),
      Arel.sql("AVG(#{usd_salary})"),
      Arel.sql("percentile_cont(0.5) WITHIN GROUP (ORDER BY #{usd_salary})")
    )
    headcount, countries, departments, total, average, median = row

    {
      headcount:,
      countries:,
      departments:,
      total_payroll_usd: money(total),
      average_salary_usd: money(average),
      median_salary_usd: money(median),
      rates_version: Country::RATES_VERSION
    }
  end

  def by_country
    Employee
      .group(:country_code, :currency)
      .order(Arel.sql("COUNT(*) DESC"), :country_code)
      .pluck(:country_code, :currency, Arel.sql("COUNT(*)"), *local_stats,
             Arel.sql("AVG(#{usd_salary})"), Arel.sql("SUM(#{usd_salary})"))
      .map do |code, currency, headcount, min, max, avg, median, avg_usd, total_usd|
        {
          country_code: code,
          country_name: Country.find(code)&.name,
          currency:,
          headcount:,
          **stats(min, max, avg, median),
          average_salary_usd: money(avg_usd),
          total_payroll_usd: money(total_usd)
        }
      end
  end

  def by_job_title(country_code)
    country = Country.find(country_code)
    return [] unless country

    Employee
      .where(country_code: country.code)
      .group(:job_title)
      .order(:job_title)
      .pluck(:job_title, Arel.sql("COUNT(*)"), *local_stats)
      .map do |job_title, headcount, min, max, avg, median|
        { job_title:, headcount:, currency: country.currency, **stats(min, max, avg, median) }
      end
  end

  def by_department
    Employee
      .group(:department)
      .order(Arel.sql("COUNT(*) DESC"), :department)
      .pluck(:department, Arel.sql("COUNT(*)"), Arel.sql("AVG(#{usd_salary})"), Arel.sql("SUM(#{usd_salary})"))
      .map do |department, headcount, avg_usd, total_usd|
        { department:, headcount:, average_salary_usd: money(avg_usd), total_payroll_usd: money(total_usd) }
      end
  end

  private

  def local_stats
    [
      Arel.sql("MIN(annual_salary)"),
      Arel.sql("MAX(annual_salary)"),
      Arel.sql("AVG(annual_salary)"),
      Arel.sql("percentile_cont(0.5) WITHIN GROUP (ORDER BY annual_salary)")
    ]
  end

  def stats(min, max, avg, median)
    { min_salary: money(min), max_salary: money(max), average_salary: money(avg), median_salary: money(median) }
  end

  # SQL expression converting annual_salary to USD using the fixed rate table.
  def usd_salary
    @usd_salary ||= begin
      cases = Country.all.map do |country|
        "WHEN #{Employee.connection.quote(country.code)} THEN #{country.usd_rate.to_s("F")}::numeric"
      end
      "(annual_salary * CASE country_code #{cases.join(' ')} END)"
    end
  end

  def money(value)
    value&.to_d&.round(2)&.to_f
  end
end
