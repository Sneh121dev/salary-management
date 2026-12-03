Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      resources :employees, only: %i[index show create update destroy]
      resource :lookups, only: :show

      scope :insights, controller: :insights, as: :insights do
        get :overview
        get :countries
        get "countries/:country_code/job_titles", action: :job_titles, as: :country_job_titles
        get :departments
      end
    end
  end

  # Everything else that a browser asks for as HTML is a client-side route.
  get "*path", to: "frontend#index",
    constraints: ->(req) { !req.path.start_with?("/api/") && req.format.html? }
  root "frontend#index"
end
