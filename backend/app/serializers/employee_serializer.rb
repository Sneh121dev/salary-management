class EmployeeSerializer
  FIELDS = %i[id full_name email job_title department country_code currency annual_salary hire_date created_at updated_at].freeze

  def self.call(employee)
    employee.slice(*FIELDS).merge("country_name" => employee.country&.name)
  end
end
