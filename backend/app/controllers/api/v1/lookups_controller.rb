module Api
  module V1
    # Values for filter dropdowns and the employee form.
    class LookupsController < ApplicationController
      def show
        render json: {
          countries: Country.all.sort_by(&:name),
          departments: Employee.distinct.order(:department).pluck(:department),
          job_titles: Employee.distinct.order(:job_title).pluck(:job_title),
          rates_version: Country::RATES_VERSION
        }
      end
    end
  end
end
