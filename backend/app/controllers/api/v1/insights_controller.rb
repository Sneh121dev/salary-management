module Api
  module V1
    class InsightsController < ApplicationController
      def overview
        render json: { data: insights.overview }
      end

      def countries
        render json: { data: insights.by_country }
      end

      def job_titles
        country = Country.find(params[:country_code])
        return render json: { error: "Country not supported" }, status: :not_found unless country

        render json: { data: insights.by_job_title(country.code) }
      end

      def departments
        render json: { data: insights.by_department }
      end

      private

      def insights
        @insights ||= SalaryInsights.new
      end
    end
  end
end
