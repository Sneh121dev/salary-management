module Api
  module V1
    class EmployeesController < ApplicationController
      PERMITTED = %i[full_name email job_title department country_code annual_salary hire_date].freeze

      before_action :set_employee, only: %i[show update destroy]

      def index
        search = EmployeeSearch.new(params.permit(:q, :country, :department, :job_title, :sort, :direction, :page, :per_page))
        render json: { data: search.results.map { EmployeeSerializer.call(_1) }, meta: search.meta }
      end

      def show
        render json: { data: EmployeeSerializer.call(@employee) }
      end

      def create
        employee = Employee.new(employee_params)
        if employee.save
          render json: { data: EmployeeSerializer.call(employee) }, status: :created
        else
          render_errors(employee)
        end
      end

      def update
        if @employee.update(employee_params)
          render json: { data: EmployeeSerializer.call(@employee) }
        else
          render_errors(@employee)
        end
      end

      def destroy
        @employee.destroy!
        head :no_content
      end

      private

      def set_employee
        @employee = Employee.find_by(id: params[:id])
        render json: { error: "Employee not found" }, status: :not_found unless @employee
      end

      def employee_params
        params.require(:employee).permit(*PERMITTED)
      end

      def render_errors(employee)
        render json: { errors: employee.errors.to_hash }, status: :unprocessable_content
      end
    end
  end
end
