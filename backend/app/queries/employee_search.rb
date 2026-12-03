# Search, filter, sort and paginate employees for the list screen.
# All work happens in SQL so the list stays fast at 10k+ rows.
class EmployeeSearch
  SORTABLE = %w[full_name annual_salary hire_date].freeze
  DEFAULT_PER_PAGE = 25
  MAX_PER_PAGE = 100

  attr_reader :page, :per_page

  def initialize(params = {})
    params = params.to_h.symbolize_keys
    @q = params[:q].to_s.strip
    @country = params[:country].presence&.upcase
    @department = params[:department].presence
    @job_title = params[:job_title].presence
    @sort = SORTABLE.include?(params[:sort].to_s) ? params[:sort].to_s : "full_name"
    @direction = params[:direction].to_s.downcase == "desc" ? :desc : :asc
    @page = [ params[:page].to_i, 1 ].max
    @per_page = (params[:per_page].presence || DEFAULT_PER_PAGE).to_i.clamp(1, MAX_PER_PAGE)
  end

  def results
    scope.order(order_clause, id: :asc).offset((page - 1) * per_page).limit(per_page)
  end

  def total
    @total ||= scope.count
  end

  def meta
    { page:, per_page:, total:, total_pages: (total.to_f / per_page).ceil }
  end

  private

  # Salaries are in different currencies, so compare them by USD equivalent.
  def order_clause
    return { @sort => @direction } unless @sort == "annual_salary"

    Arel.sql("#{Country.usd_sql} #{@direction.to_s.upcase}")
  end


  def scope
    relation = Employee.all
    relation = relation.where(country_code: @country) if @country
    relation = relation.where(department: @department) if @department
    relation = relation.where(job_title: @job_title) if @job_title
    if @q.present?
      term = "%#{Employee.sanitize_sql_like(@q)}%"
      relation = relation.where("employees.full_name ILIKE :term OR employees.email ILIKE :term", term:)
    end
    relation
  end
end
